using CityCommunicationCenter.Application.Features.CitizenMessageApprovals;
using CityCommunicationCenter.Application.Features.Social;
using CityCommunicationCenter.Application.Features.Users;
using WorkflowTaskStatus = CityCommunicationCenter.Domain.Enums.TaskStatus;

namespace CityCommunicationCenter.Application.Features.Jobs;

public sealed record GetJobsQuery(string? Scope, Guid? DepartmentId = null, string? RequestType = null) : IQuery<IReadOnlyList<JobSummaryResponse>>;

public sealed class GetJobsQueryHandler : IQueryHandler<GetJobsQuery, IReadOnlyList<JobSummaryResponse>>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ITenantContextAccessor _tenantContextAccessor;

    public GetJobsQueryHandler(IApplicationDbContext dbContext, ITenantContextAccessor tenantContextAccessor)
    {
        _dbContext = dbContext;
        _tenantContextAccessor = tenantContextAccessor;
    }

    public async ValueTask<IReadOnlyList<JobSummaryResponse>> Handle(GetJobsQuery request, CancellationToken cancellationToken)
    {
        var context = _tenantContextAccessor.GetCurrent();
        var tenantId = context.RequireTenantId();
        var userId = context.UserId;

        var scope = (request.Scope ?? "all").Trim().ToLowerInvariant();
        var actor = userId.HasValue
            ? await _dbContext.Users.AsNoTracking().FirstOrDefaultAsync(u => u.UserId == userId.Value, cancellationToken)
            : null;
        var allManagedDepartmentIds = actor is { RoleCode: RoleCode.Manager }
            ? await _dbContext.Departments
                .AsNoTracking()
                .Where(department => department.TenantId == tenantId && department.ManagerUserId == actor.UserId)
                .Select(department => department.DepartmentId)
                .ToArrayAsync(cancellationToken)
            : [];
        var managedDepartmentIds = context.ActiveDepartmentId.HasValue
            ? allManagedDepartmentIds.Contains(context.ActiveDepartmentId.Value)
                ? [context.ActiveDepartmentId.Value]
                : []
            : allManagedDepartmentIds;
        var accessibleDepartmentIds = actor is null
            ? []
            : await UserDepartmentAccess.GetScopedDepartmentIdsAsync(_dbContext, tenantId, actor, context.ActiveDepartmentId, cancellationToken);
        var visibleDepartmentIds = actor is null
            ? []
            : accessibleDepartmentIds;

        IQueryable<Job> q = _dbContext.Jobs
            .AsNoTracking()
            .Where(j => j.TenantId == tenantId && j.SourceType != JobSourceType.Routine);

        if (scope == "mine" && userId.HasValue)
        {
            // Taleplerim: kullanıcının oluşturduğu talepler. Reporter, ekranındaki departman
            // seçimiyle tüm departmanlar arasında gezebilir; diğer roller aktif departmana bağlıdır.
            q = q.Where(j => j.CreatedByUserId == userId);
            // Vatandaş Talepleri (VT-) kendi ekranında yönetilir; Operator/CRM Taleplerim yalnızca
            // birim içi ve birim dışı standart talepleri gösterir (card #1081).
            if (actor is not null && (actor.RoleCode == RoleCode.Operator || UserRoleAccess.IsCitizenRequestManager(actor)))
            {
                q = q.Where(j =>
                    j.RequestType != JobRequestType.Citizen
                    && j.SourceType != JobSourceType.SocialMessage
                    && j.SourceType != JobSourceType.CitizenRequest
                    && j.SourceType != JobSourceType.EDevlet);
            }
            if (actor?.RoleCode == RoleCode.Reporter)
            {
                if (request.DepartmentId.HasValue)
                {
                    q = q.Where(j => j.OwnerDepartmentId == request.DepartmentId.Value);
                }
            }
            else if (context.ActiveDepartmentId.HasValue)
            {
                var activeDepartmentId = context.ActiveDepartmentId.Value;
                q = q.Where(j => j.OwnerDepartmentId == activeDepartmentId);
            }
        }
        else if ((scope == "my-department" || scope == "department-pool") && actor is not null)
        {
            q = q.Where(j =>
                j.ReturnedToOperatorAtUtc == null
                && (visibleDepartmentIds.Contains(j.OwnerDepartmentId) ||
                _dbContext.JobDepartments.Any(jd => jd.JobId == j.JobId && visibleDepartmentIds.Contains(jd.DepartmentId))));
        }
        else if (scope == "pending-approval")
        {
            q = q.Where(j => j.Status == JobStatus.PendingOwnerApproval || j.Status == JobStatus.PendingExternalApproval);
            if (actor is not null && actor.RoleCode == RoleCode.Manager)
            {
                q = q.Where(j =>
                    managedDepartmentIds.Contains(j.OwnerDepartmentId) ||
                    _dbContext.JobDepartments.Any(jd => jd.JobId == j.JobId
                        && managedDepartmentIds.Contains(jd.DepartmentId)
                        && jd.Role == JobDepartmentRole.Target));
            }
        }
        else if (scope == "outgoing-department")
        {
            q = actor is { RoleCode: RoleCode.Manager } && visibleDepartmentIds.Length > 0
                ? q.Where(j => j.RequestType == JobRequestType.ExternalUnit
                    && visibleDepartmentIds.Contains(j.OwnerDepartmentId)
                    && (!_dbContext.JobDepartments.Any(jd =>
                            jd.JobId == j.JobId && jd.Role == JobDepartmentRole.Target)
                        || _dbContext.JobDepartments.Any(jd =>
                            jd.JobId == j.JobId
                            && jd.Role == JobDepartmentRole.Target
                            && jd.DepartmentId != j.OwnerDepartmentId)))
                : q.Where(_ => false);
        }
        else if (scope == "active")
        {
            q = q.Where(j => j.Status == JobStatus.Active);
        }
        else if (scope == "rejected")
        {
            q = q.Where(j => j.Status == JobStatus.Rejected || j.Status == JobStatus.Cancelled);
        }
        else if (scope == "returned-to-operator")
        {
            q = q.Where(j => j.ReturnedToOperatorAtUtc != null
                && j.Status != JobStatus.Cancelled
                && j.Status != JobStatus.Rejected
                && (j.RequestType == JobRequestType.Citizen
                    || j.SourceType == JobSourceType.SocialMessage
                    || j.SourceType == JobSourceType.CitizenRequest
                    || j.SourceType == JobSourceType.EDevlet));
            if (actor is null
                || (actor.RoleCode != RoleCode.Operator
                    && actor.RoleCode != RoleCode.SystemAdmin
                    && !UserRoleAccess.IsCitizenRequestManager(actor)))
            {
                q = q.Where(_ => false);
            }
        }
        else if (scope == "returned-cancelled")
        {
            q = q.Where(j => (j.ReturnedToOperatorAtUtc != null || j.ReturnedToOperatorReason != null)
                && (j.Status == JobStatus.Cancelled || j.Status == JobStatus.Rejected)
                && (j.RequestType == JobRequestType.Citizen
                    || j.SourceType == JobSourceType.SocialMessage
                    || j.SourceType == JobSourceType.CitizenRequest
                    || j.SourceType == JobSourceType.EDevlet));
            if (actor is null
                || (actor.RoleCode != RoleCode.Operator
                    && actor.RoleCode != RoleCode.SystemAdmin
                    && !UserRoleAccess.IsCitizenRequestManager(actor)))
            {
                q = q.Where(_ => false);
            }
        }
        else if (scope == "returned-forwarded-by-operator")
        {
            q = q.Where(j => j.ReturnedToOperatorAtUtc == null
                && j.ReturnedToOperatorReason != null
                && j.Status != JobStatus.Cancelled
                && j.Status != JobStatus.Rejected
                && (j.RequestType == JobRequestType.Citizen
                    || j.SourceType == JobSourceType.SocialMessage
                    || j.SourceType == JobSourceType.CitizenRequest
                    || j.SourceType == JobSourceType.EDevlet)
                && _dbContext.JobDepartments.Any(jd =>
                    jd.JobId == j.JobId
                    && jd.Role == JobDepartmentRole.Target));
            if (actor is null
                || (actor.RoleCode != RoleCode.Operator
                    && actor.RoleCode != RoleCode.SystemAdmin
                    && !UserRoleAccess.IsCitizenRequestManager(actor)))
            {
                q = q.Where(_ => false);
            }
        }

        if (string.Equals(request.RequestType, "Citizen", StringComparison.OrdinalIgnoreCase))
        {
            q = q.Where(j => j.RequestType == JobRequestType.Citizen
                || j.SourceType == JobSourceType.SocialMessage
                || j.SourceType == JobSourceType.CitizenRequest);
        }

        var rows = await q
            .OrderByDescending(j => j.CreatedAtUtc)
            .Select(j => new
            {
                Job = j,
                OwnerName = _dbContext.Departments
                    .AsNoTracking()
                    .Where(d => d.DepartmentId == j.OwnerDepartmentId)
                    .Select(d => (string?)d.Name)
                    .FirstOrDefault(),
                CreatedByDisplayName = j.CreatedByUserId.HasValue
                    ? _dbContext.Users
                        .AsNoTracking()
                        .Where(u => u.UserId == j.CreatedByUserId.Value)
                        .Select(u => (string?)u.DisplayName)
                        .FirstOrDefault()
                    : null,
                CreatedByDepartmentName = j.CreatedByUserId.HasValue
                    ? _dbContext.Users
                        .AsNoTracking()
                        .Where(u => u.UserId == j.CreatedByUserId.Value)
                        .Select(u => _dbContext.Departments
                            .Where(d => d.DepartmentId == u.DepartmentId)
                            .Select(d => (string?)d.Name)
                            .FirstOrDefault())
                        .FirstOrDefault()
                    : null,
                CreatedByRoleCode = j.CreatedByUserId.HasValue
                    ? _dbContext.Users
                        .AsNoTracking()
                        .Where(u => u.UserId == j.CreatedByUserId.Value)
                        .Select(u => (string?)u.RoleCode.ToString())
                        .FirstOrDefault()
                    : null,
            })
            .ToListAsync(cancellationToken);

        var jobIds = rows.Select(r => r.Job.JobId).ToArray();
        var counts = await _dbContext.Tasks
            .AsNoTracking()
            .Where(t => jobIds.Contains(t.JobId)
                && t.CurrentStatus != WorkflowTaskStatus.Completed
                && t.CurrentStatus != WorkflowTaskStatus.Cancelled
                && t.CurrentStatus != WorkflowTaskStatus.Rejected)
            .GroupBy(t => t.JobId)
            .Select(g => new { JobId = g.Key, Count = g.Count() })
            .ToListAsync(cancellationToken);
        var countsMap = counts.ToDictionary(x => x.JobId, x => x.Count);
        // Birim içi taleplerde "Gittiği Yer" altında gösterilecek atanan personel ad(lar)ı.
        var assignedUsers = await _dbContext.Tasks
            .AsNoTracking()
            .Where(t => jobIds.Contains(t.JobId) && t.AssignedUserId != null)
            .Select(t => new
            {
                t.JobId,
                DisplayName = _dbContext.Users
                    .AsNoTracking()
                    .Where(u => u.UserId == t.AssignedUserId!.Value)
                    .Select(u => u.DisplayName)
                    .FirstOrDefault(),
            })
            .ToListAsync(cancellationToken);
        var assignedUsersMap = assignedUsers
            .Where(x => !string.IsNullOrWhiteSpace(x.DisplayName))
            .GroupBy(x => x.JobId)
            .ToDictionary(g => g.Key, g => (string?)string.Join(", ", g.Select(x => x.DisplayName!).Distinct()));
        var departments = await _dbContext.JobDepartments
            .AsNoTracking()
            .Where(jd => jobIds.Contains(jd.JobId))
            .Select(jd => new
            {
                jd.JobId,
                Department = new JobDepartmentResponse(
                    jd.JobDepartmentId,
                    jd.DepartmentId,
                    _dbContext.Departments
                        .AsNoTracking()
                        .Where(d => d.DepartmentId == jd.DepartmentId)
                        .Select(d => (string?)d.Name)
                        .FirstOrDefault(),
                    jd.Role.ToString(),
                    jd.ApprovalStatus.ToString(),
                    jd.RequestedByUserId,
                    jd.ApprovedByUserId,
                    jd.ApprovedByUserId.HasValue
                        ? _dbContext.Users
                            .AsNoTracking()
                            .Where(u => u.UserId == jd.ApprovedByUserId.Value)
                            .Select(u => (string?)u.DisplayName)
                            .FirstOrDefault()
                        : null,
                    jd.RequestedAtUtc,
                    jd.DecidedAtUtc,
                    jd.RejectReason,
                    jd.Notes)
            })
            .ToListAsync(cancellationToken);
        var departmentsMap = departments
            .GroupBy(x => x.JobId)
            .ToDictionary(x => x.Key, x => (IReadOnlyCollection<JobDepartmentResponse>)x.Select(d => d.Department).ToArray());

        // Vatandaş taleplerinin VT numarası linkli sosyal mesajda tutulur; gridlerde T- yerine VT-
        // gösterebilmek için job → CitizenRequestNumber eşlemesi (card #1077).
        var citizenNumbers = await _dbContext.SocialMessages
            .AsNoTracking()
            .Where(m => m.JobId.HasValue && jobIds.Contains(m.JobId.Value) && m.CitizenRequestNumber != null)
            .Select(m => new { JobId = m.JobId!.Value, m.CitizenRequestNumber, m.CitizenRequestNumberYear })
            .ToListAsync(cancellationToken);
        var citizenNumberMap = citizenNumbers
            .GroupBy(x => x.JobId)
            .ToDictionary(
                g => g.Key,
                g => (Number: g.First().CitizenRequestNumber, Year: g.First().CitizenRequestNumberYear));
        var edevletSourceRefs = rows
            .Where(row => row.Job.SourceType == JobSourceType.EDevlet && row.Job.SourceRefId.HasValue)
            .Select(row => row.Job.SourceRefId!.Value)
            .Distinct()
            .ToArray();
        var edevletNumbers = await _dbContext.EDevletBasvurular
            .AsNoTracking()
            .Where(entity => entity.CitizenRequestNumber != null
                && ((entity.JobId.HasValue && jobIds.Contains(entity.JobId.Value))
                    || edevletSourceRefs.Contains(entity.BasvuruId)))
            .Select(entity => new { entity.BasvuruId, JobId = entity.JobId, entity.CitizenRequestNumber, entity.CitizenRequestNumberYear })
            .ToListAsync(cancellationToken);
        var noticeNumbers = await _dbContext.BilgilendirmeIstekleri
            .AsNoTracking()
            .Where(entity => entity.CitizenRequestNumber != null
                && ((entity.JobId.HasValue && jobIds.Contains(entity.JobId.Value))
                    || edevletSourceRefs.Contains(entity.BilgilendirmeIstegiId)))
            .Select(entity => new { entity.BilgilendirmeIstegiId, JobId = entity.JobId, entity.CitizenRequestNumber, entity.CitizenRequestNumberYear })
            .ToListAsync(cancellationToken);
        foreach (var extra in edevletNumbers)
        {
            var jobId = extra.JobId.HasValue && jobIds.Contains(extra.JobId.Value)
                ? extra.JobId
                : rows.FirstOrDefault(row => row.Job.SourceRefId == extra.BasvuruId)?.Job.JobId;
            if (jobId.HasValue && !citizenNumberMap.ContainsKey(jobId.Value))
            {
                citizenNumberMap[jobId.Value] = (extra.CitizenRequestNumber, extra.CitizenRequestNumberYear);
            }
        }
        foreach (var extra in noticeNumbers)
        {
            var jobId = extra.JobId.HasValue && jobIds.Contains(extra.JobId.Value)
                ? extra.JobId
                : rows.FirstOrDefault(row => row.Job.SourceRefId == extra.BilgilendirmeIstegiId)?.Job.JobId;
            if (jobId.HasValue && !citizenNumberMap.ContainsKey(jobId.Value))
            {
                citizenNumberMap[jobId.Value] = (extra.CitizenRequestNumber, extra.CitizenRequestNumberYear);
            }
        }

        // Talebin görevlerine bağlı ek süre (TaskRevision) onayları — talep gridlerindeki
        // "(Ek süre talebi)" işaretleri görev gridindeki ile aynı kurala göre üretilir (cards #1385/#1388).
        var extraTimeApprovals = await _dbContext.Approvals
            .AsNoTracking()
            .Where(a => a.SubjectType == ApprovalSubjectType.TaskRevision)
            .Join(
                _dbContext.Tasks.AsNoTracking().Where(t => jobIds.Contains(t.JobId)),
                a => a.SubjectId,
                t => t.TaskId,
                (a, t) => new { t.JobId, a.Decision, a.DecisionDateUtc })
            .ToListAsync(cancellationToken);
        var pendingExtraTimeJobIds = extraTimeApprovals
            .Where(x => x.Decision == ApprovalDecision.Pending)
            .Select(x => x.JobId)
            .ToHashSet();
        var lastExtraTimeDecisionMap = extraTimeApprovals
            .Where(x => x.Decision != ApprovalDecision.Pending)
            .GroupBy(x => x.JobId)
            .ToDictionary(
                g => g.Key,
                g => (string?)g.OrderByDescending(x => x.DecisionDateUtc).First().Decision.ToString());

        var returnedByUserIds = rows
            .Where(row => row.Job.ReturnedToOperatorByUserId.HasValue)
            .Select(row => row.Job.ReturnedToOperatorByUserId!.Value)
            .Distinct()
            .ToList();
        var returnedFromDepartmentIds = rows
            .Where(row => row.Job.ReturnedToOperatorFromDepartmentId.HasValue)
            .Select(row => row.Job.ReturnedToOperatorFromDepartmentId!.Value)
            .Distinct()
            .ToList();
        var returnedByDisplayNameMap = returnedByUserIds.Count == 0
            ? new Dictionary<Guid, string>()
            : await _dbContext.Users
                .AsNoTracking()
                .Where(user => returnedByUserIds.Contains(user.UserId))
                .Select(user => new { user.UserId, user.DisplayName })
                .ToDictionaryAsync(user => user.UserId, user => user.DisplayName, cancellationToken);
        var returnedFromDepartmentNameMap = returnedFromDepartmentIds.Count == 0
            ? new Dictionary<Guid, string>()
            : await _dbContext.Departments
                .AsNoTracking()
                .Where(department => returnedFromDepartmentIds.Contains(department.DepartmentId))
                .Select(department => new { department.DepartmentId, department.Name })
                .ToDictionaryAsync(department => department.DepartmentId, department => department.Name, cancellationToken);

        var returnedJobIdTexts = rows
            .Where(row => row.Job.ReturnedToOperatorReason != null || row.Job.ReturnedToOperatorAtUtc != null)
            .Select(row => row.Job.JobId.ToString())
            .ToList();
        var lastReturnedAtMap = returnedJobIdTexts.Count == 0
            ? new Dictionary<string, DateTimeOffset>()
            : (await _dbContext.AuditLogs
                .AsNoTracking()
                .Where(log => log.EntityType == nameof(Job)
                    && log.Action == "CitizenRequestReturnedToOperator"
                    && returnedJobIdTexts.Contains(log.EntityId))
                .Select(log => new { log.EntityId, log.CreatedAtUtc })
                .ToListAsync(cancellationToken))
                .GroupBy(log => log.EntityId)
                .ToDictionary(g => g.Key, g => g.Max(log => log.CreatedAtUtc));

        var forwardedReturnedJobIdTexts = returnedJobIdTexts.Count == 0
            ? new HashSet<string>()
            : (await _dbContext.AuditLogs
                .AsNoTracking()
                .Where(log => log.TenantId == tenantId
                    && log.EntityType == nameof(Job)
                    && log.Action == "JobTargetForwarded"
                    && returnedJobIdTexts.Contains(log.EntityId))
                .Select(log => log.EntityId)
                .Distinct()
                .ToListAsync(cancellationToken))
                .ToHashSet();

        var cancelledByRoleCodeMap = await JobSummaryResponseFactory.ResolveCancelledByRoleCodeMapAsync(
            _dbContext,
            tenantId,
            rows.Where(row => row.Job.Status == JobStatus.Cancelled).Select(row => row.Job).ToList(),
            cancellationToken);
        var releasedAtByJobId = rows.ToDictionary(row => row.Job.JobId, row => row.Job.CitizenTerminalMessageReleasedAtUtc);
        await ConversationEntryOperatorVisibility.ApplyCitizenMessageApprovalReleasedFallbackAsync(
            _dbContext,
            tenantId,
            releasedAtByJobId,
            cancellationToken);

        return rows.Select(r => new JobSummaryResponse(
            r.Job.JobId,
            r.Job.TenantId,
            r.Job.Title,
            r.Job.Status.ToString(),
            r.Job.Priority,
            r.Job.RequestType.ToString(),
            r.Job.IsProject,
            r.Job.IsProjectCreatorRequested,
            r.Job.IsProjectOwnerConfirmed,
            TurkishText.FormatEDevletCitizenName(r.Job.SourceType, r.Job.CitizenName),
            r.Job.CitizenPhone,
            r.Job.OwnerDepartmentId,
            r.OwnerName,
            r.Job.StartDateUtc,
            r.Job.DueDateUtc,
            r.Job.CompletedAtUtc,
            r.Job.CompletionPercentage,
            r.Job.IsCoordinated,
            r.Job.SourceType.ToString(),
            countsMap.GetValueOrDefault(r.Job.JobId, 0),
            departmentsMap.GetValueOrDefault(r.Job.JobId, Array.Empty<JobDepartmentResponse>()),
            r.Job.CreatedAtUtc,
            r.Job.JobNumber,
            r.Job.JobNumberYear,
            r.CreatedByDisplayName,
            r.Job.UpdatedAtUtc,
            assignedUsersMap.GetValueOrDefault(r.Job.JobId),
            r.CreatedByRoleCode,
            citizenNumberMap.GetValueOrDefault(r.Job.JobId).Number,
            citizenNumberMap.GetValueOrDefault(r.Job.JobId).Year,
            pendingExtraTimeJobIds.Contains(r.Job.JobId),
            lastExtraTimeDecisionMap.GetValueOrDefault(r.Job.JobId),
            r.Job.ReturnedToOperatorAtUtc,
            r.Job.ReturnedToOperatorReason,
            r.Job.ReturnedToOperatorByUserId,
            r.Job.ReturnedToOperatorFromDepartmentId,
            r.Job.ReturnedToOperatorFromDepartmentId is Guid returnedFromDepartmentId
                ? returnedFromDepartmentNameMap.GetValueOrDefault(returnedFromDepartmentId)
                : null,
            r.Job.ReturnedToOperatorByUserId is Guid returnedByUserId
                ? returnedByDisplayNameMap.GetValueOrDefault(returnedByUserId)
                : null,
            releasedAtByJobId.GetValueOrDefault(r.Job.JobId),
            cancelledByRoleCodeMap.GetValueOrDefault(r.Job.JobId),
            r.Job.HadOverdueDueDate,
            r.Job.ReturnedToOperatorAtUtc
                ?? (lastReturnedAtMap.TryGetValue(r.Job.JobId.ToString(), out var lastReturnedAt)
                    ? lastReturnedAt
                    : null),
            PlannedAtUtc: r.Job.PlannedAtUtc,
            Neighborhood: r.Job.Neighborhood,
            Street: r.Job.Street,
            StreetNo: r.Job.StreetNo,
            CreatedByDepartmentName: r.CreatedByDepartmentName,
            HasInterDepartmentForward: forwardedReturnedJobIdTexts.Contains(r.Job.JobId.ToString()))).ToArray();
    }
}

public sealed record GetJobByIdQuery(Guid JobId) : IQuery<JobDetailResponse?>;

public sealed class GetJobByIdQueryHandler : IQueryHandler<GetJobByIdQuery, JobDetailResponse?>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ITenantContextAccessor _tenantContextAccessor;

    public GetJobByIdQueryHandler(IApplicationDbContext dbContext, ITenantContextAccessor tenantContextAccessor)
    {
        _dbContext = dbContext;
        _tenantContextAccessor = tenantContextAccessor;
    }

    public async ValueTask<JobDetailResponse?> Handle(GetJobByIdQuery request, CancellationToken cancellationToken)
    {
        var context = _tenantContextAccessor.GetCurrent();
        var tenantId = context.RequireTenantId();
        var job = await _dbContext.Jobs
            .AsNoTracking()
            .FirstOrDefaultAsync(j => j.JobId == request.JobId && j.TenantId == tenantId, cancellationToken);
        if (job is null) return null;

        var ownerName = await _dbContext.Departments.AsNoTracking()
            .Where(d => d.DepartmentId == job.OwnerDepartmentId)
            .Select(d => d.Name)
            .FirstOrDefaultAsync(cancellationToken);

        var createdByName = job.CreatedByUserId.HasValue
            ? await _dbContext.Users.AsNoTracking()
                .Where(u => u.UserId == job.CreatedByUserId.Value)
                .Select(u => u.DisplayName)
                .FirstOrDefaultAsync(cancellationToken)
            : null;

        var createdByRoleCode = job.CreatedByUserId.HasValue
            ? await _dbContext.Users.AsNoTracking()
                .Where(u => u.UserId == job.CreatedByUserId.Value)
                .Select(u => (string?)u.RoleCode.ToString())
                .FirstOrDefaultAsync(cancellationToken)
            : null;

        var depts = await _dbContext.JobDepartments
            .AsNoTracking()
            .Where(jd => jd.JobId == job.JobId)
            .Select(jd => new JobDepartmentResponse(
                jd.JobDepartmentId,
                jd.DepartmentId,
                _dbContext.Departments
                    .AsNoTracking()
                    .Where(d => d.DepartmentId == jd.DepartmentId)
                    .Select(d => (string?)d.Name)
                    .FirstOrDefault(),
                jd.Role.ToString(),
                jd.ApprovalStatus.ToString(),
                jd.RequestedByUserId,
                jd.ApprovedByUserId,
                jd.ApprovedByUserId.HasValue
                    ? _dbContext.Users
                        .AsNoTracking()
                        .Where(u => u.UserId == jd.ApprovedByUserId.Value)
                        .Select(u => (string?)u.DisplayName)
                        .FirstOrDefault()
                    : null,
                jd.RequestedAtUtc,
                jd.DecidedAtUtc,
                jd.RejectReason,
                jd.Notes))
            .ToListAsync(cancellationToken);

        var tasks = await _dbContext.Tasks
            .AsNoTracking()
            .Where(t => t.JobId == job.JobId)
            .Select(t => new TaskSummaryResponse(
                t.TaskId,
                t.TenantId,
                t.JobId,
                job.Title,
                job.RequestType.ToString(),
                job.SourceType.ToString(),
                job.JobNumber,
                job.JobNumberYear,
                t.Title,
                t.Priority,
                t.CurrentStatus.ToString(),
                t.AssignedDepartmentId,
                _dbContext.Departments
                    .AsNoTracking()
                    .Where(dep => dep.DepartmentId == t.AssignedDepartmentId)
                    .Select(dep => (string?)dep.Name)
                    .FirstOrDefault(),
                t.AssignedUserId,
                _dbContext.Users
                    .AsNoTracking()
                    .Where(u => u.UserId == t.AssignedUserId)
                    .Select(u => (string?)u.DisplayName)
                    .FirstOrDefault(),
                t.DueDateUtc,
                t.CompletionPercentage,
                t.EstimatedHours,
                t.ActualHours,
                _dbContext.Users
                    .AsNoTracking()
                    .Where(u => u.UserId == t.CreatedByUserId)
                    .Select(u => (string?)u.DisplayName)
                    .FirstOrDefault(),
                t.CreatedAtUtc,
                _dbContext.Users
                    .AsNoTracking()
                    .Where(u => u.UserId == t.OwnerUserId)
                    .Select(u => (string?)u.DisplayName)
                    .FirstOrDefault(),
                t.TaskNumber,
                t.TaskNumberYear,
                _dbContext.Departments
                    .AsNoTracking()
                    .Where(dep => dep.DepartmentId == job.OwnerDepartmentId)
                    .Select(dep => (string?)dep.Name)
                    .FirstOrDefault(),
                t.CompletedAtUtc,
                t.UpdatedAtUtc,
                null,
                t.OwnerUserId,
                t.AssignedAtUtc,
                (DateTimeOffset?)null,
                // Yöneticide bekleyen ek süre talebi — talep detayı "Görev Detayları" kartındaki
                // "(Ek süre talebi)" işareti için (card #1385, GetTasksQuery ile aynı desen).
                _dbContext.Approvals.Any(approval =>
                    approval.SubjectType == ApprovalSubjectType.TaskRevision
                    && approval.SubjectId == t.TaskId
                    && approval.Decision == ApprovalDecision.Pending),
                // Sonuçlanmış en güncel ek süre talebinin kararı.
                _dbContext.Approvals
                    .Where(approval => approval.SubjectType == ApprovalSubjectType.TaskRevision
                        && approval.SubjectId == t.TaskId
                        && approval.Decision != ApprovalDecision.Pending)
                    .OrderByDescending(approval => approval.DecisionDateUtc)
                    .Select(approval => (string?)approval.Decision.ToString())
                    .FirstOrDefault(),
                // Görevi atayan yöneticinin adı (card #709). Dikkat: eski kod bu subquery'yi bir
                // pozisyon önce (LastExtraTimeRequestDecision slotunda) geçiriyordu — card #1385
                // incelemesinde düzeltildi.
                _dbContext.Users
                    .AsNoTracking()
                    .Where(u => u.UserId == t.AssigningManagerId)
                    .Select(u => (string?)u.DisplayName)
                    .FirstOrDefault()))
            .ToListAsync(cancellationToken);

        var taskIds = tasks.Select(task => task.TaskId).ToList();
        if (taskIds.Count > 0)
        {
            var taskDescriptions = await _dbContext.Tasks
                .AsNoTracking()
                .Where(task => taskIds.Contains(task.TaskId))
                .Select(task => new
                {
                    task.TaskId,
                    task.Description,
                    // Notes alanı görev ilerleme/durum değişikliği geçmişinde de yazılıyor (genel bir
                    // "son not" alanı) — sadece tamamlanmış görevlerde "Görev Tamamlama Notu" olarak
                    // anlamlı olduğundan, gereksiz veri sızıntısını önlemek için diğer durumlarda null
                    // gönderilir (card #1402 review notu).
                    Notes = task.CurrentStatus.ToString() == "Completed" ? task.Notes : null,
                    // İptal/red notu yalnızca terminal görevlerde "Görev İptal Notu" kartına gider (card #1530).
                    RevisionReason = task.CurrentStatus.ToString() == "Cancelled"
                        || task.CurrentStatus.ToString() == "Rejected"
                        ? task.RevisionReason
                        : null,
                })
                .ToDictionaryAsync(task => task.TaskId, task => task, cancellationToken);

            var taskAttachmentRows = await _dbContext.Attachments
                .AsNoTracking()
                .Where(attachment => attachment.TenantId == tenantId
                    && attachment.EntityType == "Task"
                    && taskIds.Contains(attachment.EntityId))
                .OrderBy(attachment => attachment.CreatedAtUtc)
                .Select(attachment => new
                {
                    attachment.EntityId,
                    Response = new AttachmentResponse(
                        attachment.AttachmentId,
                        attachment.FileName,
                        attachment.ContentType,
                        attachment.FileSizeBytes,
                        attachment.RelativeUrl,
                        attachment.CreatedAtUtc),
                })
                .ToListAsync(cancellationToken);

            var attachmentsByTask = taskAttachmentRows
                .GroupBy(row => row.EntityId)
                .ToDictionary(
                    group => group.Key,
                    group => (IReadOnlyCollection<AttachmentResponse>)group.Select(row => row.Response).ToList());

            // Görevlerin "Durum Değiştir" geçmişi — talep detayı "Görev Bilgileri" kartında
            // Görevlerim ile aynı gösterim için (card #1541). GetTaskByIdQuery'deki mantıkla
            // aynı, ama tüm görevler için tek sorguda toplu çekilir (N+1 önlenir).
            var taskIdStrings = taskIds.Select(id => id.ToString()).ToList();
            var taskStatusAuditRows = await _dbContext.AuditLogs.AsNoTracking()
                .Where(a => a.TenantId == tenantId
                    && a.EntityType == nameof(WorkTask)
                    && taskIdStrings.Contains(a.EntityId)
                    && a.Action == "TaskStatusChanged"
                    && a.StatusAtEvent != null)
                .OrderBy(a => a.EventTimeUtc)
                .Select(a => new { a.EntityId, a.StatusAtEvent, a.Details, a.Notes, a.ActorDisplayName, a.EventTimeUtc })
                .ToListAsync(cancellationToken);
            var statusHistoryByTask = taskStatusAuditRows
                .GroupBy(row => row.EntityId)
                .ToDictionary(
                    group => Guid.Parse(group.Key),
                    group =>
                    {
                        var transitions = group
                            .Select(audit =>
                            {
                                var parts = audit.Details?.Split("->", 2);
                                var fromStatus = parts?.Length == 2 ? parts[0] : null;
                                return new TaskStatusChangeHistoryResponse(
                                    fromStatus,
                                    audit.StatusAtEvent!,
                                    audit.Notes,
                                    audit.ActorDisplayName,
                                    audit.EventTimeUtc);
                            })
                            .ToList();
                        transitions.Reverse();
                        return (IReadOnlyCollection<TaskStatusChangeHistoryResponse>)transitions;
                    });

            tasks = tasks
                .Select(task => task with
                {
                    Description = taskDescriptions.GetValueOrDefault(task.TaskId)?.Description,
                    // Görevin kendi tamamlama/durum değişikliği notu — "Görev Tamamlama Notu" kartı için (card #1402).
                    Notes = taskDescriptions.GetValueOrDefault(task.TaskId)?.Notes,
                    // İptal/red nedeni — "Görev İptal Notu" kartı için (card #1530).
                    RevisionReason = taskDescriptions.GetValueOrDefault(task.TaskId)?.RevisionReason,
                    Attachments = attachmentsByTask.GetValueOrDefault(task.TaskId) ?? Array.Empty<AttachmentResponse>(),
                    StatusChangeHistory = statusHistoryByTask.GetValueOrDefault(task.TaskId),
                })
                .ToList();
        }

        var approvals = await _dbContext.Approvals.AsNoTracking()
            .Where(a => a.SubjectType == ApprovalSubjectType.Job && a.SubjectId == job.JobId)
            .OrderBy(a => a.StepOrder)
            .Select(a => new ApprovalStepResponse(
                a.ApprovalId, a.SubjectType.ToString(), a.SubjectId,
                a.ApproverUserId, a.StepOrder, a.Decision.ToString(),
                a.DecisionDateUtc, a.Comment))
            .ToListAsync(cancellationToken);

        var attachments = await _dbContext.Attachments
            .AsNoTracking()
            .Where(a => a.TenantId == tenantId && a.EntityType == "Job" && a.EntityId == request.JobId)
            .OrderBy(a => a.CreatedAtUtc)
            .Select(a => new AttachmentResponse(a.AttachmentId, a.FileName, a.ContentType, a.FileSizeBytes, a.RelativeUrl, a.CreatedAtUtc))
            .ToListAsync(cancellationToken);

        // Durumu belirleyen kullanıcı + tamamlama notu, denetim kaydı/görevlerden türetilir (card 643).
        var jobStatusStr = job.Status.ToString();
        string? jobStatusActorDisplayName = null;
        string? jobCompletionNote = null;
        if (jobStatusStr is "Cancelled" or "Rejected")
        {
            jobStatusActorDisplayName = await _dbContext.AuditLogs.AsNoTracking()
                .Where(a => a.TenantId == tenantId && a.EntityId == request.JobId.ToString()
                    && (a.Action == "JobCancelled" || a.Action == "JobOwnerRejected"))
                .OrderByDescending(a => a.EventTimeUtc)
                .Select(a => a.ActorDisplayName)
                .FirstOrDefaultAsync(cancellationToken);
        }
        else if (jobStatusStr == "Completed")
        {
            var completedTask = await _dbContext.Tasks.AsNoTracking()
                .Where(t => t.TenantId == tenantId && t.JobId == job.JobId && t.CompletedAtUtc != null)
                .OrderByDescending(t => t.CompletedAtUtc)
                .Select(t => new { t.TaskId, t.Notes })
                .FirstOrDefaultAsync(cancellationToken);
            jobCompletionNote = completedTask?.Notes;
            if (completedTask != null)
            {
                var completedTaskId = completedTask.TaskId.ToString();
                jobStatusActorDisplayName = await _dbContext.AuditLogs.AsNoTracking()
                    .Where(a => a.TenantId == tenantId && a.EntityId == completedTaskId && a.Action == "TaskCompleted")
                    .OrderByDescending(a => a.EventTimeUtc)
                    .Select(a => a.ActorDisplayName)
                    .FirstOrDefaultAsync(cancellationToken);
            }
        }
        else if (jobStatusStr == "PendingOwnerApproval")
        {
            var managerUserId = await _dbContext.Departments.AsNoTracking()
                .Where(d => d.DepartmentId == job.OwnerDepartmentId)
                .Select(d => d.ManagerUserId)
                .FirstOrDefaultAsync(cancellationToken);
            if (managerUserId.HasValue)
            {
                jobStatusActorDisplayName = await _dbContext.Users.AsNoTracking()
                    .Where(u => u.UserId == managerUserId.Value)
                    .Select(u => u.DisplayName)
                    .FirstOrDefaultAsync(cancellationToken);
            }
        }

        // Yazdır/detay VT- için linkli sosyal mesaj (#r467 / #3521: JobId veya SourceRefId).
        var citizenRequestCandidates = await _dbContext.SocialMessages.AsNoTracking()
            .Where(m => m.TenantId == tenantId
                && m.CitizenRequestNumber != null
                && (m.JobId == job.JobId
                    || (job.SourceRefId.HasValue && m.SocialMessageId == job.SourceRefId.Value)))
            .Select(m => new
            {
                m.CitizenRequestNumber,
                m.CitizenRequestNumberYear,
                m.Channel,
                m.SocialMessageId,
                m.JobId,
                m.Tags,
                m.Category,
            })
            .ToListAsync(cancellationToken);
        var citizenRequest = citizenRequestCandidates
            .OrderByDescending(m => m.JobId == job.JobId)
            .ThenByDescending(m => m.CitizenRequestNumberYear)
            .ThenByDescending(m => m.CitizenRequestNumber)
            .FirstOrDefault();

        string? sourceChannel = null;
        Guid? sourceSocialMessageId = job.SourceRefId;
        if (job.SourceRefId.HasValue)
        {
            var sourceMessage = await _dbContext.SocialMessages.AsNoTracking()
                .Where(m => m.SocialMessageId == job.SourceRefId.Value && m.TenantId == tenantId)
                .Select(m => new { m.Channel, m.SocialMessageId })
                .FirstOrDefaultAsync(cancellationToken);
            if (sourceMessage is not null)
            {
                sourceChannel = sourceMessage.Channel.ToString();
                sourceSocialMessageId = sourceMessage.SocialMessageId;
            }
        }

        if (sourceChannel is null && citizenRequest is not null)
        {
            sourceChannel = citizenRequest.Channel.ToString();
            sourceSocialMessageId ??= citizenRequest.SocialMessageId;
        }

        var citizenRequestNumber = citizenRequest?.CitizenRequestNumber;
        var citizenRequestYear = citizenRequest?.CitizenRequestNumberYear;
        string? citizenEmail = null;
        string? citizenHomePhone = null;
        string? citizenWorkPhone = null;
        string? citizenFax = null;
        string? citizenContactAddress = null;
        if (job.SourceType == JobSourceType.EDevlet)
        {
            sourceChannel = "EDevlet";
            sourceSocialMessageId = null;
            var edevletRequest = await _dbContext.EDevletBasvurular.AsNoTracking()
                .Where(entity => entity.TenantId == tenantId
                    && (entity.JobId == job.JobId
                        || (job.SourceRefId.HasValue && entity.BasvuruId == job.SourceRefId.Value)))
                .Select(entity => new { entity.CitizenRequestNumber, entity.CitizenRequestNumberYear, entity.Email, entity.PhoneNumbersJson, entity.OpenAddress })
                .FirstOrDefaultAsync(cancellationToken);
            if (edevletRequest is not null)
            {
                citizenRequestNumber ??= edevletRequest.CitizenRequestNumber;
                citizenRequestYear ??= edevletRequest.CitizenRequestNumberYear;
                citizenEmail = string.IsNullOrWhiteSpace(edevletRequest.Email) ? null : edevletRequest.Email.Trim();
                citizenHomePhone = EDevletPhoneList.First(edevletRequest.PhoneNumbersJson, "EV");
                citizenWorkPhone = EDevletPhoneList.First(edevletRequest.PhoneNumbersJson, "IS");
                citizenFax = EDevletPhoneList.First(edevletRequest.PhoneNumbersJson, "FAKS");
                citizenContactAddress = string.IsNullOrWhiteSpace(edevletRequest.OpenAddress) ? null : edevletRequest.OpenAddress.Trim();
            }
            else
            {
                var notice = await _dbContext.BilgilendirmeIstekleri.AsNoTracking()
                    .Where(entity => entity.TenantId == tenantId
                        && (entity.JobId == job.JobId
                            || (job.SourceRefId.HasValue && entity.BilgilendirmeIstegiId == job.SourceRefId.Value)))
                    .Select(entity => new { entity.CitizenRequestNumber, entity.CitizenRequestNumberYear, entity.Eposta })
                    .FirstOrDefaultAsync(cancellationToken);
                if (notice is not null)
                {
                    citizenRequestNumber ??= notice.CitizenRequestNumber;
                    citizenRequestYear ??= notice.CitizenRequestNumberYear;
                    citizenEmail = string.IsNullOrWhiteSpace(notice.Eposta) ? null : notice.Eposta.Trim();
                }
            }
        }

        string? citizenOutboundMessage = null;
        string? citizenApprovalReleasedNote = null;
        string? citizenMessageApproverDisplayName = null;
        string? citizenOutboundEditorDisplayName = null;
        string? citizenOutboundRelayerDisplayName = null;
        string? citizenUpdatedCompletionNote = null;
        string? citizenCompletionNoteEditorDisplayName = null;
        string? citizenOriginalCompletionNote = null;
        string? citizenTaskAttachmentEditorDisplayName = null;
        var hasCitizenWaPhoneLink = citizenRequest is not null
            && (citizenRequest.Channel == SocialChannel.WhatsApp
                || citizenRequest.Channel == SocialChannel.Phone);
        var hasTerminalCitizenTask = tasks.Exists(task =>
            task.CurrentStatus is "Cancelled" or "Rejected" or "Completed");
        var isCitizenRequest = JobCitizenRequestHelper.IsCitizenRequest(job);
        var shouldResolveCitizenOutbound = isCitizenRequest
            && (citizenRequest is not null || job.SourceRefId.HasValue)
            && (hasCitizenWaPhoneLink
                || job.SourceRefId.HasValue
                || job.CitizenTerminalMessageReleasedAtUtc.HasValue
                || job.Status is JobStatus.Cancelled or JobStatus.Rejected or JobStatus.Completed
                || hasTerminalCitizenTask);
        string? returnedFromDepartmentName = null;
        string? returnedByDisplayName = null;
        if (job.ReturnedToOperatorFromDepartmentId is Guid returnedFromDepartmentId)
        {
            returnedFromDepartmentName = await _dbContext.Departments.AsNoTracking()
                .Where(department => department.DepartmentId == returnedFromDepartmentId)
                .Select(department => department.Name)
                .FirstOrDefaultAsync(cancellationToken);
        }

        if (job.ReturnedToOperatorByUserId is Guid returnedByUserId)
        {
            returnedByDisplayName = await _dbContext.Users.AsNoTracking()
                .Where(user => user.UserId == returnedByUserId)
                .Select(user => user.DisplayName)
                .FirstOrDefaultAsync(cancellationToken);
        }

        if (isCitizenRequest)
        {
            // #3508/#3513/#3515/#3491: Onaylayan/release sosyal mesaj eşlemesi olmadan da audit'ten çözülür.
            citizenApprovalReleasedNote = await CitizenMessageApprovalNoteResolver.ResolveReleasedApprovalNoteAsync(
                _dbContext, tenantId, job.JobId, cancellationToken);
            citizenMessageApproverDisplayName = await CitizenMessageApprovalNoteResolver.ResolveMessageApproverDisplayNameAsync(
                _dbContext, tenantId, job.JobId, cancellationToken, job.CitizenTerminalMessageReleasedAtUtc);
            var completionNoteEdit = await CitizenMessageApprovalNoteResolver.ResolveCompletionNoteEditSplitAsync(
                _dbContext, tenantId, job.JobId, cancellationToken);
            citizenOriginalCompletionNote = completionNoteEdit.OriginalNote;
            citizenUpdatedCompletionNote = completionNoteEdit.UpdatedNote;
            citizenCompletionNoteEditorDisplayName = completionNoteEdit.EditorDisplayName;
            citizenTaskAttachmentEditorDisplayName = await CitizenMessageApprovalTaskAttachmentAudit.ResolveEditorDisplayNameAsync(
                _dbContext, tenantId, job.JobId, cancellationToken);

            if (shouldResolveCitizenOutbound)
            {
                var linkedMessages = citizenRequest is not null
                    ? await _dbContext.SocialMessages.AsNoTracking()
                        .Where(m => m.TenantId == tenantId
                            && m.CitizenRequestNumber != null
                            && (m.Channel == SocialChannel.WhatsApp || m.Channel == SocialChannel.Phone)
                            && (m.JobId == job.JobId
                                || (job.SourceRefId.HasValue && m.SocialMessageId == job.SourceRefId.Value)
                                || (m.CitizenRequestNumber == citizenRequest.CitizenRequestNumber
                                    && m.CitizenRequestNumberYear == citizenRequest.CitizenRequestNumberYear)))
                        .Select(m => new
                        {
                            m.Channel,
                            m.SocialMessageId,
                            m.RespondedAtUtc,
                            m.ResponseContent,
                            m.ReceivedAtUtc,
                        })
                        .ToListAsync(cancellationToken)
                    : await _dbContext.SocialMessages.AsNoTracking()
                        .Where(m => m.TenantId == tenantId
                            && job.SourceRefId.HasValue
                            && m.SocialMessageId == job.SourceRefId.Value
                            && (m.Channel == SocialChannel.WhatsApp || m.Channel == SocialChannel.Phone))
                        .Select(m => new
                        {
                            m.Channel,
                            m.SocialMessageId,
                            m.RespondedAtUtc,
                            m.ResponseContent,
                            m.ReceivedAtUtc,
                        })
                        .ToListAsync(cancellationToken);
                var orderedLinkedMessages = linkedMessages
                    .OrderByDescending(m => job.SourceRefId.HasValue && m.SocialMessageId == job.SourceRefId.Value)
                    .ThenByDescending(m => citizenRequest is not null && m.SocialMessageId == citizenRequest.SocialMessageId)
                    .ThenByDescending(m => m.ReceivedAtUtc)
                    .ToList();

                // #3504/#3521/#3527: CancelJob ReleasedAtUtc sıfırlasa bile iletilmiş mesaj detayda görünür;
                // VT numarası veya SourceRefId ile eşleşen WA/Phone konuşmalarında outbound aranır.
                foreach (var linkedMessage in orderedLinkedMessages)
                {
                    // Phone: İşleme Alındı/Yapılmakta SMS'i RespondedAtUtc'yi erken set eder;
                    // terminal outbound yalnız yönetici release sonrası gerçek terminal SMS'te (#3664/#3665).
                    var smsResponse = linkedMessage.Channel == SocialChannel.Phone
                        && job.CitizenTerminalMessageReleasedAtUtc.HasValue
                        && linkedMessage.RespondedAtUtc.HasValue
                        && linkedMessage.RespondedAtUtc >= job.CitizenTerminalMessageReleasedAtUtc
                        ? linkedMessage.ResponseContent
                        : null;
                    var note = await CitizenMessageApprovalNoteResolver.ResolveOutboundDisplayNoteAsync(
                        _dbContext,
                        tenantId,
                        job,
                        linkedMessage.Channel,
                        linkedMessage.SocialMessageId,
                        smsResponse,
                        cancellationToken);
                    if (!string.IsNullOrWhiteSpace(note))
                    {
                        citizenOutboundMessage = note;
                        break;
                    }
                }

            }

            var outboundActors = await CitizenMessageApprovalNoteResolver.ResolveOutboundDeliveryActorsAsync(
                _dbContext,
                tenantId,
                job.JobId,
                sourceSocialMessageId,
                cancellationToken);
            citizenOutboundEditorDisplayName = outboundActors.EditorDisplayName;
            citizenOutboundRelayerDisplayName = outboundActors.RelayerDisplayName;
            if (job.SourceType == JobSourceType.EDevlet)
            {
                var sentReplyNote = await CitizenMessageApprovalNoteResolver.ResolveEDevletSentReplyNoteAsync(
                    _dbContext,
                    tenantId,
                    job.JobId,
                    job.CitizenTerminalMessageReleasedAtUtc,
                    cancellationToken);
                if (!string.IsNullOrWhiteSpace(sentReplyNote))
                {
                    citizenOutboundMessage = sentReplyNote;
                    if (!string.IsNullOrWhiteSpace(citizenOutboundRelayerDisplayName))
                    {
                        citizenOutboundEditorDisplayName = null;
                    }
                }
            }
        }

        var linkedTaskIds = await _dbContext.Tasks
            .AsNoTracking()
            .Where(task => task.JobId == job.JobId && task.TenantId == tenantId)
            .Select(task => task.TaskId)
            .ToListAsync(cancellationToken);
        var managerNotes = await _dbContext.JobManagerNotes
            .Where(note => note.JobId == job.JobId && note.TenantId == tenantId)
            .OrderBy(note => note.CreatedAtUtc)
            .Select(note => new JobManagerNoteResponse(
                note.NoteId, note.AuthorUserId, note.AuthorDisplayName, note.Text, note.CreatedAtUtc, note.UpdatedAtUtc))
            .ToListAsync(cancellationToken);

        var forwardLogs = await _dbContext.AuditLogs
            .AsNoTracking()
            .Where(log => log.TenantId == tenantId
                && log.EntityType == nameof(Job)
                && log.EntityId == job.JobId.ToString()
                && log.Action == "JobTargetForwarded")
            .OrderBy(log => log.EventTimeUtc)
            .Select(log => new { log.Details, log.ActorDisplayName, log.EventTimeUtc, log.Notes })
            .ToListAsync(cancellationToken);
        var latestForward = forwardLogs.Count > 0 ? forwardLogs[^1] : null;
        string? forwardedFromDepartmentName = null;
        if (latestForward is not null
            && ParseForwardFromDepartmentId(latestForward.Details) is Guid forwardedFromDepartmentId)
        {
            forwardedFromDepartmentName = await _dbContext.Departments
                .AsNoTracking()
                .Where(department => department.TenantId == tenantId && department.DepartmentId == forwardedFromDepartmentId)
                .Select(department => department.Name)
                .FirstOrDefaultAsync(cancellationToken);
        }

        var dueDateChanges = await JobDueDateChangeResolver.ResolveAsync(
            _dbContext, tenantId, job.JobId, linkedTaskIds, cancellationToken);

        return new JobDetailResponse(
            job.JobId, job.TenantId, job.Title, job.Description,
            job.Status.ToString(), job.Priority,
            job.RequestType.ToString(), job.IsProject, job.IsProjectCreatorRequested, job.IsProjectOwnerConfirmed, TurkishText.FormatEDevletCitizenName(job.SourceType, job.CitizenName), job.CitizenPhone,
            job.OwnerDepartmentId, ownerName,
            job.StartDateUtc, job.DueDateUtc, job.CompletedAtUtc,
            job.CompletionPercentage, job.IsCoordinated,
            job.SourceType.ToString(), job.SourceRefId, job.CancelReason,
            job.Latitude, job.Longitude,
            job.Neighborhood, job.Street, job.StreetNo, job.OpenAddress,
            createdByName, job.CreatedAtUtc,
            job.JobNumber, job.JobNumberYear,
            job.ManagerNote,
            depts, tasks, approvals, attachments,
            jobStatusActorDisplayName, jobCompletionNote, job.UpdatedAtUtc, createdByRoleCode,
            citizenRequestNumber, citizenRequestYear,
            citizenOutboundMessage, citizenApprovalReleasedNote,
            job.LocationMapsUrl,
            sourceChannel, sourceSocialMessageId,
            citizenMessageApproverDisplayName,
            citizenOutboundEditorDisplayName,
            citizenOutboundRelayerDisplayName,
            SplitRequestTags(citizenRequest?.Tags, citizenRequest?.Category),
            job.ReturnedToOperatorAtUtc,
            job.ReturnedToOperatorReason,
            job.ReturnedToOperatorFromDepartmentId,
            returnedFromDepartmentName,
            returnedByDisplayName,
            job.HadOverdueDueDate,
            dueDateChanges,
            citizenUpdatedCompletionNote,
            citizenCompletionNoteEditorDisplayName,
            citizenOriginalCompletionNote,
            citizenTaskAttachmentEditorDisplayName,
            managerNotes,
            forwardLogs.Count,
            forwardedFromDepartmentName,
            job.PlannedAtUtc,
            job.PlanRecordedAtUtc,
            job.PlannedByDisplayName,
            citizenEmail,
            citizenHomePhone,
            citizenWorkPhone,
            citizenFax,
            latestForward?.ActorDisplayName,
            latestForward?.EventTimeUtc,
            string.IsNullOrWhiteSpace(latestForward?.Notes) ? null : latestForward.Notes.Trim(),
            citizenContactAddress);
    }

    /// <summary>"From=&lt;guid&gt; To=&lt;guid&gt;" biçimindeki yönlendirme denetim detayından kaynak birim kimliği.</summary>
    private static Guid? ParseForwardFromDepartmentId(string? details)
    {
        const string prefix = "From=";
        if (string.IsNullOrWhiteSpace(details) || !details.StartsWith(prefix, StringComparison.Ordinal))
        {
            return null;
        }

        var end = details.IndexOf(' ', prefix.Length);
        var raw = end < 0 ? details[prefix.Length..] : details[prefix.Length..end];
        return Guid.TryParse(raw, out var id) ? id : null;
    }

    private static IReadOnlyCollection<string> SplitRequestTags(string? tags, string? category = null)
    {
        var result = new List<string>();
        if (!string.IsNullOrWhiteSpace(category))
        {
            result.Add(category.Trim());
        }

        if (!string.IsNullOrWhiteSpace(tags))
        {
            foreach (var tag in tags.Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
            {
                if (string.IsNullOrWhiteSpace(tag))
                {
                    continue;
                }

                if (!result.Contains(tag, StringComparer.OrdinalIgnoreCase))
                {
                    result.Add(tag);
                }
            }
        }

        return result;
    }
}
