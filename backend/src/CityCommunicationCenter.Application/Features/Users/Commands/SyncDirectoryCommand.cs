using System.Globalization;
using Microsoft.Extensions.Localization;

namespace CityCommunicationCenter.Application.Features.Users;

public sealed record SyncDirectoryCommand(Guid? TenantIdOverride = null, bool AddNewUsers = false) : ICommand<SyncDirectoryResult>;

public sealed record SyncDirectoryProfileChange(
    string Field,
    string? OldValue,
    string? NewValue);

public sealed record SyncDirectoryUpdatedUser(
    Guid UserId,
    string DisplayName,
    IReadOnlyList<SyncDirectoryProfileChange> Changes);

public sealed record SyncDirectoryResult(
    int UpdatedCount,
    int UnchangedCount,
    int NewDirectoryCount,
    string Message,
    IReadOnlyList<SyncDirectoryUpdatedUser> UpdatedUsers);

public sealed class SyncDirectoryCommandHandler : ICommandHandler<SyncDirectoryCommand, SyncDirectoryResult>
{
    private static readonly CultureInfo Tr = CultureInfo.GetCultureInfo("tr-TR");

    private readonly IApplicationDbContext _dbContext;
    private readonly ITenantContextAccessor _tenantContextAccessor;
    private readonly ILdapAuthenticationService _ldapAuthenticationService;
    private readonly ITenantLdapSettingsService _tenantLdapSettingsService;
    private readonly IStringLocalizer<ApplicationResource> _localizer;

    public SyncDirectoryCommandHandler(
        IApplicationDbContext dbContext,
        ITenantContextAccessor tenantContextAccessor,
        ILdapAuthenticationService ldapAuthenticationService,
        ITenantLdapSettingsService tenantLdapSettingsService,
        IStringLocalizer<ApplicationResource> localizer)
    {
        _dbContext = dbContext;
        _tenantContextAccessor = tenantContextAccessor;
        _ldapAuthenticationService = ldapAuthenticationService;
        _tenantLdapSettingsService = tenantLdapSettingsService;
        _localizer = localizer;
    }

    public async ValueTask<SyncDirectoryResult> Handle(SyncDirectoryCommand request, CancellationToken cancellationToken)
    {
        var context = _tenantContextAccessor.GetCurrent();
        var tenantId = request.TenantIdOverride ?? context.RequireTenantId();
        var ldapSettings = await _tenantLdapSettingsService.GetSettingsAsync(tenantId, cancellationToken);
        if (!ldapSettings.CanSearch)
        {
            throw new ValidationException(_localizer["ValidationLdapSearchUnavailable"]);
        }

        var directoryUsers = await _ldapAuthenticationService.ListUsersAsync(tenantId, cancellationToken);
        var linkedUsers = await _dbContext.Users
            .Where(user => user.TenantId == tenantId && user.UserSource == UserSource.Ldap)
            .ToListAsync(cancellationToken);

        var departments = await _dbContext.Departments
            .Where(department => department.TenantId == tenantId)
            .ToListAsync(cancellationToken);
        var departmentByName = departments
            .GroupBy(department => department.Name.Trim(), StringComparer.Create(Tr, CompareOptions.IgnoreCase))
            .ToDictionary(
                group => group.Key,
                group => group.First(),
                StringComparer.Create(Tr, CompareOptions.IgnoreCase));

        var byExternalId = linkedUsers
            .Where(user => !string.IsNullOrWhiteSpace(user.ExternalIdentityId))
            .GroupBy(user => user.ExternalIdentityId!, StringComparer.OrdinalIgnoreCase)
            .ToDictionary(group => group.Key, group => group.First(), StringComparer.OrdinalIgnoreCase);
        var byUsername = linkedUsers
            .Where(user => !string.IsNullOrWhiteSpace(user.Username))
            .GroupBy(user => user.Username!, StringComparer.OrdinalIgnoreCase)
            .ToDictionary(group => group.Key, group => group.First(), StringComparer.OrdinalIgnoreCase);

        var updatedCount = 0;
        var unchangedCount = 0;
        var createdCount = 0;
        var updatedUsers = new List<SyncDirectoryUpdatedUser>();

        foreach (var directoryUser in directoryUsers)
        {
            ApplicationUser? linked = null;
            if (!string.IsNullOrWhiteSpace(directoryUser.ExternalIdentityId)
                && byExternalId.TryGetValue(directoryUser.ExternalIdentityId, out var byId))
            {
                linked = byId;
            }
            else if (!string.IsNullOrWhiteSpace(directoryUser.Username)
                && byUsername.TryGetValue(directoryUser.Username, out var byName))
            {
                linked = byName;
            }

            if (linked is null)
            {
                continue;
            }

            var profileChanges = ApplyDirectoryProfile(linked, directoryUser);
            var previousDepartmentName = departments
                .FirstOrDefault(department => department.DepartmentId == linked.DepartmentId)
                ?.Name;
            var departmentChanged = await TryApplyDirectoryDepartmentAsync(
                linked,
                directoryUser.Department,
                departmentByName,
                tenantId,
                cancellationToken);
            if (departmentChanged)
            {
                profileChanges.Add(new SyncDirectoryProfileChange(
                    "Department",
                    previousDepartmentName,
                    directoryUser.Department?.Trim()));
            }

            var previousRole = linked.RoleCode.ToString();
            var roleChanged = await TryApplyManagerRoleFromTitleAsync(
                linked,
                directoryUser.Title,
                tenantId,
                cancellationToken);
            if (roleChanged)
            {
                profileChanges.Add(new SyncDirectoryProfileChange(
                    "Role",
                    previousRole,
                    linked.RoleCode.ToString()));
            }

            if (profileChanges.Count > 0)
            {
                linked.UpdatedAtUtc = DateTimeOffset.UtcNow;
                linked.UpdatedByUserId = context.UserId;
                updatedCount += 1;
                updatedUsers.Add(new SyncDirectoryUpdatedUser(
                    linked.UserId,
                    linked.DisplayName,
                    profileChanges));
            }
            else
            {
                unchangedCount += 1;
            }
        }

        if (request.AddNewUsers)
        {
            createdCount = await AddNewDirectoryUsersAsync(
                directoryUsers,
                tenantId,
                context.UserId,
                departments,
                departmentByName,
                byExternalId,
                byUsername,
                cancellationToken);
        }

        var disabledDirectoryUsers = await _ldapAuthenticationService.ListDisabledUsersAsync(tenantId, cancellationToken);
        var disabledUserIds = new HashSet<Guid>();
        foreach (var directoryUser in disabledDirectoryUsers)
        {
            ApplicationUser? linked = null;
            if (!string.IsNullOrWhiteSpace(directoryUser.ExternalIdentityId))
            {
                byExternalId.TryGetValue(directoryUser.ExternalIdentityId, out linked);
            }

            if (linked is null && !string.IsNullOrWhiteSpace(directoryUser.Username))
            {
                byUsername.TryGetValue(directoryUser.Username, out linked);
            }

            if (linked is null || !linked.IsActive || !disabledUserIds.Add(linked.UserId))
            {
                continue;
            }

            linked.IsActive = false;
            linked.ActiveSessionId = null;
            linked.MobileSessionId = null;
            linked.UpdatedAtUtc = DateTimeOffset.UtcNow;
            linked.UpdatedByUserId = context.UserId;
            updatedCount += 1;
            updatedUsers.Add(new SyncDirectoryUpdatedUser(
                linked.UserId,
                linked.DisplayName,
                [new SyncDirectoryProfileChange("IsActive", "true", "false")]));
        }

        var newDirectoryCount = directoryUsers.Count(candidate =>
        {
            var linkedById = !string.IsNullOrWhiteSpace(candidate.ExternalIdentityId)
                && byExternalId.ContainsKey(candidate.ExternalIdentityId);
            var linkedByName = !string.IsNullOrWhiteSpace(candidate.Username)
                && byUsername.ContainsKey(candidate.Username);
            return !linkedById && !linkedByName;
        });

        _dbContext.AuditLogs.Add(new AuditLog
        {
            AuditLogId = Guid.NewGuid(),
            TenantId = tenantId,
            EntityType = "DirectorySync",
            EntityId = tenantId.ToString(),
            Action = "DirectorySyncCompleted",
            ActorUserId = context.UserId,
            Details = $"LDAP profil senkronu: updated={updatedCount}, unchanged={unchangedCount}, created={createdCount}, new={newDirectoryCount}.",
        });
        await _dbContext.SaveChangesAsync(cancellationToken);

        var message = createdCount > 0 && updatedCount > 0
            ? $"{createdCount} yeni LDAP kullanıcısı eklendi, {updatedCount} kullanıcının profili güncellendi."
            : createdCount > 0
                ? $"{createdCount} yeni LDAP kullanıcısı eklendi."
                : updatedCount > 0
                    ? $"{updatedCount} kullanıcının LDAP profili güncellendi."
                    : "Güncellenecek LDAP profili bulunamadı.";

        return new SyncDirectoryResult(updatedCount, unchangedCount, newDirectoryCount, message, updatedUsers);
    }

    private async Task<int> AddNewDirectoryUsersAsync(
        IReadOnlyList<LdapDirectoryUser> directoryUsers,
        Guid tenantId,
        Guid? actorUserId,
        List<Department> departments,
        Dictionary<string, Department> departmentByName,
        Dictionary<string, ApplicationUser> byExternalId,
        Dictionary<string, ApplicationUser> byUsername,
        CancellationToken cancellationToken)
    {
        var allUsers = await _dbContext.Users
            .Where(user => user.TenantId == tenantId)
            .ToListAsync(cancellationToken);
        var takenUsernames = allUsers
            .Where(user => !string.IsNullOrWhiteSpace(user.Username))
            .Select(user => user.Username!)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);
        var takenExternalIds = allUsers
            .Where(user => !string.IsNullOrWhiteSpace(user.ExternalIdentityId))
            .Select(user => user.ExternalIdentityId!)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);
        var occupiedManagerDepartments = allUsers
            .Where(user => user.RoleCode == RoleCode.Manager && user.IsActive)
            .Select(user => user.DepartmentId)
            .ToHashSet();

        var createdCount = 0;
        foreach (var directoryUser in directoryUsers)
        {
            if (string.IsNullOrWhiteSpace(directoryUser.Username)
                || string.IsNullOrWhiteSpace(directoryUser.Department))
            {
                continue;
            }

            var username = directoryUser.Username.Trim();
            var alreadyLinked =
                (!string.IsNullOrWhiteSpace(directoryUser.ExternalIdentityId)
                    && (byExternalId.ContainsKey(directoryUser.ExternalIdentityId)
                        || takenExternalIds.Contains(directoryUser.ExternalIdentityId)))
                || byUsername.ContainsKey(username)
                || takenUsernames.Contains(username);
            if (alreadyLinked)
            {
                continue;
            }

            var department = ResolveOrCreateDirectoryDepartment(
                directoryUser.Department,
                departments,
                departmentByName,
                tenantId,
                actorUserId);
            if (department is null)
            {
                continue;
            }

            var roleCode = RoleCode.Staff;
            if (TurkishText.TitleImpliesManager(directoryUser.Title)
                && !occupiedManagerDepartments.Contains(department.DepartmentId))
            {
                var managerSeatTaken = await UserManagerQuotaValidator.IsManagerSeatTakenAsync(
                    _dbContext,
                    tenantId,
                    department.DepartmentId,
                    currentUserId: null,
                    cancellationToken);
                if (!managerSeatTaken)
                {
                    roleCode = RoleCode.Manager;
                }
            }

            var user = new ApplicationUser
            {
                UserId = Guid.NewGuid(),
                TenantId = tenantId,
                DepartmentId = department.DepartmentId,
                Username = username,
                DisplayName = string.IsNullOrWhiteSpace(directoryUser.DisplayName)
                    ? username
                    : directoryUser.DisplayName.Trim(),
                Email = NormalizeOptionalEmail(directoryUser.Email),
                ExternalIdentityId = string.IsNullOrWhiteSpace(directoryUser.ExternalIdentityId)
                    ? null
                    : directoryUser.ExternalIdentityId,
                RoleCode = roleCode,
                UserSource = UserSource.Ldap,
                IsActive = true,
                Title = Truncate(directoryUser.Title, 200),
                Phone = Truncate(directoryUser.Phone, 50),
                MobilePhone = Truncate(directoryUser.MobilePhone, 50),
                CreatedByUserId = actorUserId,
            };

            _dbContext.Users.Add(user);
            if (roleCode == RoleCode.Manager)
            {
                await UserManagerQuotaValidator.MarkAsManagerAsync(
                    _dbContext,
                    tenantId,
                    department.DepartmentId,
                    user.UserId,
                    cancellationToken);
                occupiedManagerDepartments.Add(department.DepartmentId);
            }

            _dbContext.AuditLogs.Add(new AuditLog
            {
                AuditLogId = Guid.NewGuid(),
                TenantId = tenantId,
                EntityType = nameof(ApplicationUser),
                EntityId = user.UserId.ToString(),
                Action = "UserCreated",
                ActorUserId = actorUserId,
                Details = $"User '{user.Username}' created (role={user.RoleCode}).",
            });

            takenUsernames.Add(username);
            if (!string.IsNullOrWhiteSpace(user.ExternalIdentityId))
            {
                takenExternalIds.Add(user.ExternalIdentityId);
                byExternalId[user.ExternalIdentityId] = user;
            }

            byUsername[username] = user;
            createdCount += 1;
        }

        return createdCount;
    }

    private Department? ResolveOrCreateDirectoryDepartment(
        string ldapDepartmentName,
        List<Department> departments,
        Dictionary<string, Department> departmentByName,
        Guid tenantId,
        Guid? actorUserId)
    {
        var name = ldapDepartmentName.Trim();
        var existingDepartment = departments.FirstOrDefault(entity =>
                entity.DepartmentType != "Administration"
                && TurkishText.EqualsIgnoreCase(entity.Name, name))
            ?? departments.FirstOrDefault(entity =>
                TurkishText.EqualsIgnoreCase(entity.Name, name));

        if (existingDepartment is not null)
        {
            if (existingDepartment.DepartmentType == "Administration"
                && !TurkishText.EqualsIgnoreCase(existingDepartment.Name, "Sistem Yönetimi"))
            {
                existingDepartment.DepartmentType = "Müdürlük";
            }

            return existingDepartment;
        }

        var newDepartment = new Department
        {
            DepartmentId = Guid.NewGuid(),
            TenantId = tenantId,
            Name = name,
            DepartmentType = "Müdürlük",
            CreatedByUserId = actorUserId,
        };
        _dbContext.Departments.Add(newDepartment);
        departments.Add(newDepartment);
        departmentByName[name] = newDepartment;
        return newDepartment;
    }

    private static List<SyncDirectoryProfileChange> ApplyDirectoryProfile(ApplicationUser user, LdapDirectoryUser directoryUser)
    {
        var changes = new List<SyncDirectoryProfileChange>();

        if (!string.IsNullOrWhiteSpace(directoryUser.Username)
            && !string.Equals(user.Username, directoryUser.Username, StringComparison.Ordinal))
        {
            changes.Add(new SyncDirectoryProfileChange("Username", user.Username, directoryUser.Username.Trim()));
            user.Username = directoryUser.Username.Trim();
        }

        if (!string.IsNullOrWhiteSpace(directoryUser.DisplayName)
            && !string.Equals(user.DisplayName, directoryUser.DisplayName, StringComparison.Ordinal))
        {
            changes.Add(new SyncDirectoryProfileChange("DisplayName", user.DisplayName, directoryUser.DisplayName.Trim()));
            user.DisplayName = directoryUser.DisplayName.Trim();
        }

        var email = NormalizeOptionalEmail(directoryUser.Email);
        if (email is not null && !string.Equals(user.Email, email, StringComparison.OrdinalIgnoreCase))
        {
            changes.Add(new SyncDirectoryProfileChange("Email", user.Email, email));
            user.Email = email;
        }

        var title = Truncate(directoryUser.Title, 200);
        if (title is not null && !string.Equals(user.Title, title, StringComparison.Ordinal))
        {
            changes.Add(new SyncDirectoryProfileChange("Title", user.Title, title));
            user.Title = title;
        }

        var phone = Truncate(directoryUser.Phone, 50);
        if (phone is not null && !string.Equals(user.Phone, phone, StringComparison.Ordinal))
        {
            changes.Add(new SyncDirectoryProfileChange("Phone", user.Phone, phone));
            user.Phone = phone;
        }

        var mobilePhone = Truncate(directoryUser.MobilePhone, 50);
        if (mobilePhone is not null && !string.Equals(user.MobilePhone, mobilePhone, StringComparison.Ordinal))
        {
            changes.Add(new SyncDirectoryProfileChange("MobilePhone", user.MobilePhone, mobilePhone));
            user.MobilePhone = mobilePhone;
        }

        if (!string.IsNullOrWhiteSpace(directoryUser.ExternalIdentityId)
            && !string.Equals(user.ExternalIdentityId, directoryUser.ExternalIdentityId, StringComparison.OrdinalIgnoreCase))
        {
            changes.Add(new SyncDirectoryProfileChange("ExternalIdentityId", user.ExternalIdentityId, directoryUser.ExternalIdentityId));
            user.ExternalIdentityId = directoryUser.ExternalIdentityId;
        }

        return changes;
    }

    /// <summary>LDAP birim adını sistem birimiyle eşleştirip günceller (card #1787 reopen).</summary>
    private async Task<bool> TryApplyDirectoryDepartmentAsync(
        ApplicationUser user,
        string? ldapDepartmentName,
        IReadOnlyDictionary<string, Department> departmentByName,
        Guid tenantId,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(ldapDepartmentName))
        {
            return false;
        }

        var key = ldapDepartmentName.Trim();
        if (!departmentByName.TryGetValue(key, out var department)
            || department.DepartmentId == user.DepartmentId)
        {
            return false;
        }

        if (user.RoleCode == RoleCode.Manager)
        {
            try
            {
                await UserManagerQuotaValidator.EnsureSingleManagerPerDepartmentAsync(
                    _dbContext,
                    tenantId,
                    department.DepartmentId,
                    user.UserId,
                    cancellationToken);
            }
            catch (ValidationException)
            {
                return false;
            }
        }

        user.DepartmentId = department.DepartmentId;
        return true;
    }

    private async Task<bool> TryApplyManagerRoleFromTitleAsync(
        ApplicationUser user,
        string? title,
        Guid tenantId,
        CancellationToken cancellationToken)
    {
        if (user.RoleCode is RoleCode.SystemAdmin or RoleCode.Manager)
        {
            return false;
        }

        if (!TurkishText.TitleImpliesManager(title ?? user.Title))
        {
            return false;
        }

        try
        {
            await UserManagerQuotaValidator.EnsureSingleManagerPerDepartmentAsync(
                _dbContext,
                tenantId,
                user.DepartmentId,
                user.UserId,
                cancellationToken);
        }
        catch (ValidationException)
        {
            return false;
        }

        user.RoleCode = RoleCode.Manager;
        return true;
    }

    private static string? Truncate(string? value, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        var trimmed = value.Trim();
        return trimmed.Length <= maxLength ? trimmed : trimmed[..maxLength];
    }

    private static string? NormalizeOptionalEmail(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        var trimmed = value.Trim();
        return trimmed.Contains('@', StringComparison.Ordinal) ? trimmed : null;
    }
}
