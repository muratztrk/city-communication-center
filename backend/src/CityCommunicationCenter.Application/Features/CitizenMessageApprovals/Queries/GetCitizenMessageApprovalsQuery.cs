using CityCommunicationCenter.Application.Features.Social;
using CityCommunicationCenter.Application.Features.Users;
using CityCommunicationCenter.Domain.Entities;

namespace CityCommunicationCenter.Application.Features.CitizenMessageApprovals.Queries;

/// <summary>
/// Vatandaşa Gönderilecek Mesaj Onayı listesi: scope `to-send` | `sent` | `all`;
/// channel `whatsapp` | `phone` | null=ikisi (card #2039 / #2112).
/// </summary>
public sealed record GetCitizenMessageApprovalsQuery(string? Scope, string? Channel = null)
    : IQuery<IReadOnlyList<CitizenMessageApprovalResponse>>;

public sealed class GetCitizenMessageApprovalsQueryHandler
    : IQueryHandler<GetCitizenMessageApprovalsQuery, IReadOnlyList<CitizenMessageApprovalResponse>>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ITenantContextAccessor _tenantContextAccessor;

    public GetCitizenMessageApprovalsQueryHandler(
        IApplicationDbContext dbContext,
        ITenantContextAccessor tenantContextAccessor)
    {
        _dbContext = dbContext;
        _tenantContextAccessor = tenantContextAccessor;
    }

    public async ValueTask<IReadOnlyList<CitizenMessageApprovalResponse>> Handle(
        GetCitizenMessageApprovalsQuery request,
        CancellationToken cancellationToken)
    {
        var context = _tenantContextAccessor.GetCurrent();
        var tenantId = context.RequireTenantId();
        var userId = context.UserId;

        var channelFilter = (request.Channel ?? string.Empty).Trim().ToLowerInvariant();
        var smsMode = channelFilter is "phone" or "sms";
        var edevletMode = channelFilter is "edevlet" or "e-devlet";
        var whatsappOnly = channelFilter is "whatsapp" or "wa";

        var actor = userId.HasValue
            ? await _dbContext.Users.AsNoTracking().FirstOrDefaultAsync(u => u.UserId == userId.Value, cancellationToken)
            : null;
        if (actor is null || !CitizenMessageApprovalAccess.CanAccessPage(actor, smsMode || edevletMode))
        {
            return [];
        }

        // Yönetici "Vatandaşa Gönderilecek Mesaj Onayı" (whatsapp mode): WA + Çağrı.
        // Operatör "Sms Onayı" (phone mode): yalnız Phone; yönetici release sonrası (#6a6ee0ee).
        // e-Devlet Cevap Onayı: Mesaj Onayı'nda onaylanmış terminal e-Devlet işleri.
        // Onaysız kayıt bu sayfada görünmez. SMS gönderimi yok.
        IQueryable<Job> q = edevletMode
            ? _dbContext.Jobs
                .AsNoTracking()
                .Where(j => j.TenantId == tenantId
                    && j.SourceType == JobSourceType.EDevlet
                    && j.CitizenTerminalMessageReleasedAtUtc != null
                    && (j.Status == JobStatus.Completed
                        || j.Status == JobStatus.Cancelled
                        || (j.Status == JobStatus.Rejected && j.CancelReason != null)))
            : _dbContext.Jobs
            .AsNoTracking()
            .Where(j => j.TenantId == tenantId
                && (j.Status == JobStatus.Completed
                    || j.Status == JobStatus.Cancelled
                    || (j.Status == JobStatus.Rejected && j.CancelReason != null))
                && (_dbContext.SocialMessages.Any(m => m.TenantId == tenantId
                    && m.CitizenRequestNumber != null
                    && (whatsappOnly
                        ? (m.Channel == SocialChannel.WhatsApp || m.Channel == SocialChannel.Phone)
                        : smsMode
                            ? m.Channel == SocialChannel.Phone
                            : (m.Channel == SocialChannel.WhatsApp || m.Channel == SocialChannel.Phone))
                    && (m.JobId == j.JobId
                        || (j.SourceRefId.HasValue && m.SocialMessageId == j.SourceRefId.Value)))
                    || (!smsMode && j.SourceType == JobSourceType.EDevlet)));

        var scope = (request.Scope ?? "to-send").Trim().ToLowerInvariant();
        if (edevletMode)
        {
            // Onay Bekleyen: bu release ile kuyruğa alınmış, cevabı henüz gönderilmemiş.
            // Onaylanan: Cevabı Gönder yazılmış, ya da kuyruk kaydı olmayan eski gönderim.
            q = scope switch
            {
                "sent" => q.Where(j =>
                    _dbContext.AuditLogs.Any(a => a.TenantId == tenantId
                        && a.EntityType == nameof(Job)
                        && a.EntityId == j.JobId.ToString()
                        && a.Action == CitizenMessageApprovalAccess.EDevletReplySentAction
                        && j.CitizenTerminalMessageReleasedAtUtc != null
                        && a.EventTimeUtc >= j.CitizenTerminalMessageReleasedAtUtc)
                    || !_dbContext.AuditLogs.Any(a => a.TenantId == tenantId
                        && a.EntityType == nameof(Job)
                        && a.EntityId == j.JobId.ToString()
                        && a.Action == CitizenMessageApprovalAccess.EDevletReplyQueuedAction
                        && j.CitizenTerminalMessageReleasedAtUtc != null
                        && a.EventTimeUtc >= j.CitizenTerminalMessageReleasedAtUtc)),
                "all" => q,
                _ => q.Where(j =>
                    _dbContext.AuditLogs.Any(a => a.TenantId == tenantId
                        && a.EntityType == nameof(Job)
                        && a.EntityId == j.JobId.ToString()
                        && a.Action == CitizenMessageApprovalAccess.EDevletReplyQueuedAction
                        && j.CitizenTerminalMessageReleasedAtUtc != null
                        && a.EventTimeUtc >= j.CitizenTerminalMessageReleasedAtUtc)
                    && !_dbContext.AuditLogs.Any(a => a.TenantId == tenantId
                        && a.EntityType == nameof(Job)
                        && a.EntityId == j.JobId.ToString()
                        && a.Action == CitizenMessageApprovalAccess.EDevletReplySentAction
                        && j.CitizenTerminalMessageReleasedAtUtc != null
                        && a.EventTimeUtc >= j.CitizenTerminalMessageReleasedAtUtc)),
            };
        }
        else if (smsMode)
        {
            // Sms Onayı: yönetici release sonrası.
            // İşleme Alındı/Yapılmakta SMS'i RespondedAtUtc'yi erken set eder (#6a5e1e23) —
            // terminal SMS bekleyen = RespondedAtUtc yok VEYA release'ten önce.
            // Terminal SMS gönderilince RespondedAtUtc >= ReleasedAt olur.
            q = scope switch
            {
                "sent" => q.Where(j => j.CitizenTerminalMessageReleasedAtUtc != null
                    && _dbContext.SocialMessages.Any(m => m.TenantId == tenantId
                        && m.Channel == SocialChannel.Phone
                        && m.CitizenRequestNumber != null
                        && m.RespondedAtUtc != null
                        && m.RespondedAtUtc >= j.CitizenTerminalMessageReleasedAtUtc
                        && (m.JobId == j.JobId
                            || (j.SourceRefId.HasValue && m.SocialMessageId == j.SourceRefId.Value)))),
                "all" => q.Where(j => j.CitizenTerminalMessageReleasedAtUtc != null),
                _ => q.Where(j => j.CitizenTerminalMessageReleasedAtUtc != null
                    && _dbContext.SocialMessages.Any(m => m.TenantId == tenantId
                        && m.Channel == SocialChannel.Phone
                        && m.CitizenRequestNumber != null
                        && (m.RespondedAtUtc == null
                            || m.RespondedAtUtc < j.CitizenTerminalMessageReleasedAtUtc)
                        && (m.JobId == j.JobId
                            || (j.SourceRefId.HasValue && m.SocialMessageId == j.SourceRefId.Value)))),
            };
        }
        else
        {
            q = scope switch
            {
                "sent" => q.Where(j => j.CitizenTerminalMessageReleasedAtUtc != null),
                "all" => q,
                _ => q.Where(j => j.CitizenTerminalMessageReleasedAtUtc == null
                    && !_dbContext.AuditLogs.Any(a => a.TenantId == tenantId
                        && a.EntityType == nameof(Job)
                        && a.EntityId == j.JobId.ToString()
                        && a.Action == "CitizenMessageJobSuppressedViaTaskStatusChange"
                        && a.EventTimeUtc > (
                            _dbContext.AuditLogs
                                .Where(b => b.TenantId == tenantId
                                    && b.EntityType == nameof(Job)
                                    && b.EntityId == j.JobId.ToString()
                                    && (b.Action == "JobCompleted"
                                        || b.Action == "JobCancelled"
                                        || b.Action == "JobOwnerRejected"
                                        || b.Action == "JobTargetRejected"))
                                .Select(b => (DateTimeOffset?)b.EventTimeUtc)
                                .Max() ?? DateTimeOffset.MinValue))),
            };
        }

        if (actor.RoleCode == RoleCode.Manager)
        {
            var visibleDepartmentIds = await UserDepartmentAccess.GetScopedDepartmentIdsAsync(
                _dbContext, tenantId, actor, context.ActiveDepartmentId, cancellationToken);
            q = q.Where(j =>
                visibleDepartmentIds.Contains(j.OwnerDepartmentId) ||
                _dbContext.JobDepartments.Any(jd => jd.JobId == j.JobId && visibleDepartmentIds.Contains(jd.DepartmentId)));
        }
        else if (UserRoleAccess.IsCitizenRequestManager(actor))
        {
            var accessibleDepartmentIds = await UserDepartmentAccess.GetScopedDepartmentIdsAsync(
                _dbContext, tenantId, actor, context.ActiveDepartmentId, cancellationToken);
            q = q.Where(j => _dbContext.JobDepartments.Any(jd => jd.JobId == j.JobId
                && jd.Role == JobDepartmentRole.Target
                && accessibleDepartmentIds.Contains(jd.DepartmentId)));
        }
        // SystemAdmin / Operator (sms): no additional department scoping.

        var jobs = await q.OrderByDescending(j => j.CreatedAtUtc).ToListAsync(cancellationToken);
        if (jobs.Count == 0)
        {
            return [];
        }

        var jobIds = jobs.Select(j => j.JobId).ToArray();
        var sourceRefIds = jobs
            .Where(j => j.SourceRefId.HasValue)
            .Select(j => j.SourceRefId!.Value)
            .Distinct()
            .ToArray();
        var messages = await _dbContext.SocialMessages
            .AsNoTracking()
            .Where(m => m.TenantId == tenantId
                && ((m.JobId.HasValue && jobIds.Contains(m.JobId.Value))
                    || sourceRefIds.Contains(m.SocialMessageId)))
            .OrderByDescending(m => m.ReceivedAtUtc)
            .ToListAsync(cancellationToken);
        var messageByJobId = new Dictionary<Guid, SocialMessage>();
        foreach (var job in jobs)
        {
            var linked = messages.FirstOrDefault(m => m.JobId == job.JobId)
                ?? (job.SourceRefId.HasValue
                    ? messages.FirstOrDefault(m => m.SocialMessageId == job.SourceRefId.Value)
                    : null);
            if (linked is not null)
            {
                messageByJobId[job.JobId] = linked;
            }
        }

        var ownerNames = await _dbContext.Departments
            .AsNoTracking()
            .Where(d => d.TenantId == tenantId)
            .Select(d => new { d.DepartmentId, d.Name })
            .ToDictionaryAsync(d => d.DepartmentId, d => d.Name, cancellationToken);

        var edevletNumbers = edevletMode || jobs.Any(job => job.SourceType == JobSourceType.EDevlet)
            ? await LoadEdevletRequestNumbersAsync(tenantId, jobIds, sourceRefIds, cancellationToken)
            : new Dictionary<Guid, (int? Number, int? Year)>();

        var results = new List<CitizenMessageApprovalResponse>(jobs.Count);
        foreach (var job in jobs)
        {
            messageByJobId.TryGetValue(job.JobId, out var message);
            if (message is null && job.SourceType != JobSourceType.EDevlet)
            {
                continue;
            }

            var note = await CitizenMessageApprovalNoteResolver.ResolveAsync(_dbContext, tenantId, job, cancellationToken);
            var messageApprovedAtUtc = ResolveMessageApprovedAtUtc(job, message, smsMode);
            var messageApproverDisplayName = await CitizenMessageApprovalNoteResolver.ResolveMessageApproverDisplayNameAsync(
                _dbContext, tenantId, job.JobId, cancellationToken, job.CitizenTerminalMessageReleasedAtUtc);
            if (smsMode && messageApprovedAtUtc.HasValue)
            {
                messageApproverDisplayName = await CitizenMessageApprovalNoteResolver.ResolveTerminalSmsSenderDisplayNameAsync(
                        _dbContext, tenantId, job.JobId, cancellationToken)
                    ?? messageApproverDisplayName;
            }

            var edevletNumber = edevletNumbers.GetValueOrDefault(job.JobId);
            if (edevletNumber.Number is null && job.SourceRefId.HasValue)
            {
                edevletNumber = edevletNumbers.GetValueOrDefault(job.SourceRefId.Value);
            }

            results.Add(new CitizenMessageApprovalResponse(
                job.JobId,
                message?.SocialMessageId ?? job.JobId,
                message?.Channel.ToString() ?? nameof(SocialChannel.EDevlet),
                message?.CitizenRequestNumber ?? edevletNumber.Number,
                message?.CitizenRequestNumberYear ?? edevletNumber.Year,
                message?.ReceivedAtUtc ?? job.CreatedAtUtc,
                TurkishText.FormatEDevletCitizenName(job.SourceType, job.CitizenName),
                job.CitizenPhone,
                job.Title,
                job.DueDateUtc,
                job.Status.ToString(),
                note,
                job.OwnerDepartmentId,
                ownerNames.GetValueOrDefault(job.OwnerDepartmentId),
                job.CitizenTerminalMessageReleasedAtUtc,
                messageApprovedAtUtc,
                job.CompletedAtUtc,
                job.UpdatedAtUtc,
                messageApproverDisplayName,
                job.Neighborhood,
                job.Street,
                job.StreetNo));
        }

        // Sms Onayı Giden/Tümü: SMS Onay Tarihi en yeni üstte (#3535).
        if (smsMode && (scope is "sent" or "all"))
        {
            return results
                .OrderByDescending(row => row.MessageApprovedAtUtc ?? DateTimeOffset.MinValue)
                .ToList();
        }

        return results;
    }

    private static DateTimeOffset? ResolveMessageApprovedAtUtc(Job job, SocialMessage? message, bool smsMode)
    {
        if (smsMode)
        {
            if (job.CitizenTerminalMessageReleasedAtUtc is null
                || message?.RespondedAtUtc is null
                || message.RespondedAtUtc < job.CitizenTerminalMessageReleasedAtUtc)
            {
                return null;
            }

            return message.RespondedAtUtc;
        }

        return job.CitizenTerminalMessageReleasedAtUtc;
    }

    private async Task<Dictionary<Guid, (int? Number, int? Year)>> LoadEdevletRequestNumbersAsync(
        Guid tenantId,
        Guid[] jobIds,
        Guid[] sourceRefIds,
        CancellationToken cancellationToken)
    {
        var numbers = new Dictionary<Guid, (int? Number, int? Year)>();
        var basvurular = await _dbContext.EDevletBasvurular
            .AsNoTracking()
            .Where(entity => entity.TenantId == tenantId
                && ((entity.JobId.HasValue && jobIds.Contains(entity.JobId.Value))
                    || sourceRefIds.Contains(entity.BasvuruId)))
            .Select(entity => new { entity.BasvuruId, entity.JobId, entity.CitizenRequestNumber, entity.CitizenRequestNumberYear })
            .ToListAsync(cancellationToken);
        foreach (var entity in basvurular)
        {
            var value = (entity.CitizenRequestNumber, entity.CitizenRequestNumberYear);
            numbers[entity.BasvuruId] = value;
            if (entity.JobId.HasValue)
            {
                numbers[entity.JobId.Value] = value;
            }
        }

        var notices = await _dbContext.BilgilendirmeIstekleri
            .AsNoTracking()
            .Where(entity => entity.TenantId == tenantId
                && ((entity.JobId.HasValue && jobIds.Contains(entity.JobId.Value))
                    || sourceRefIds.Contains(entity.BilgilendirmeIstegiId)))
            .Select(entity => new { entity.BilgilendirmeIstegiId, entity.JobId, entity.CitizenRequestNumber, entity.CitizenRequestNumberYear })
            .ToListAsync(cancellationToken);
        foreach (var entity in notices)
        {
            var value = (entity.CitizenRequestNumber, entity.CitizenRequestNumberYear);
            numbers[entity.BilgilendirmeIstegiId] = value;
            if (entity.JobId.HasValue)
            {
                numbers[entity.JobId.Value] = value;
            }
        }

        return numbers;
    }
}
