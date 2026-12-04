using CityCommunicationCenter.Application.Features.Jobs;

namespace CityCommunicationCenter.Application.Features.CitizenMessageApprovals.Commands;

/// <summary>
/// Vatandaşa Gönderilecek Mesaj Onayı — "Mesajı Gönder": terminal otomatik mesajı + notu operatör
/// WhatsApp ekranına Pending olarak serbest bırakır. `SendPendingConversationEntryCommand` DEĞİLDİR;
/// Manager/CRM burada yalnızca serbest bırakır, gerçek gönderimi Operator/SystemAdmin yapar (card #2039).
/// </summary>
public sealed record ReleaseCitizenMessageApprovalCommand(Guid JobId, Guid? ActorUserId) : ICommand<bool>;

public sealed class ReleaseCitizenMessageApprovalCommandHandler : ICommandHandler<ReleaseCitizenMessageApprovalCommand, bool>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ITenantContextAccessor _tenantContextAccessor;
    private readonly ICitizenJobStatusNotifier _citizenJobStatusNotifier;

    public ReleaseCitizenMessageApprovalCommandHandler(
        IApplicationDbContext dbContext,
        ITenantContextAccessor tenantContextAccessor,
        ICitizenJobStatusNotifier citizenJobStatusNotifier)
    {
        _dbContext = dbContext;
        _tenantContextAccessor = tenantContextAccessor;
        _citizenJobStatusNotifier = citizenJobStatusNotifier;
    }

    public async ValueTask<bool> Handle(ReleaseCitizenMessageApprovalCommand request, CancellationToken cancellationToken)
    {
        var context = _tenantContextAccessor.GetCurrent();
        var tenantId = context.RequireTenantId();
        var actor = await JobWorkflowAuthorization.RequireActorAsync(
            _dbContext, request.ActorUserId, tenantId, cancellationToken);

        var job = await CitizenMessageApprovalAccess.FindEligibleTerminalJobAsync(
            _dbContext, tenantId, request.JobId, track: false, cancellationToken);
        if (job is null)
        {
            return false;
        }

        if (!await CitizenMessageApprovalAccess.CanAccessJobAsync(
                _dbContext, tenantId, actor, job, context.ActiveDepartmentId, cancellationToken))
        {
            throw new ForbiddenAccessException("Bu talebin vatandaş mesajını gönderme yetkiniz yok.");
        }

        if (job.SourceType == JobSourceType.EDevlet)
        {
            var edevletNote = await CitizenMessageApprovalNoteResolver.ResolveAsync(_dbContext, tenantId, job, cancellationToken);
            if (string.IsNullOrWhiteSpace(edevletNote))
            {
                throw new ValidationException([
                    new FluentValidation.Results.ValidationFailure(
                        nameof(request.JobId),
                        "Vatandaşa gönderilecek mesajın notu boş olamaz. Lütfen önce Notu Düzenle ile bir not girin.")
                ]);
            }

            var tracked = await _dbContext.Jobs.FirstAsync(
                entity => entity.JobId == job.JobId && entity.TenantId == tenantId,
                cancellationToken);
            var alreadySent = tracked.CitizenTerminalMessageReleasedAtUtc is not null;
            // Son durum SMS'i yalnız Cevabı Gönder onayında gider. İlk Mesajı Onayla göndermez.
            if (alreadySent)
            {
                var smsSent = await _citizenJobStatusNotifier.SendEDevletCitizenSmsAsync(
                    tenantId,
                    job.JobId,
                    terminal: true,
                    edevletNote,
                    cancellationToken);
                if (!smsSent)
                {
                    throw new ValidationException([
                        new FluentValidation.Results.ValidationFailure(
                            nameof(request.JobId),
                            "Vatandaşa SMS gönderilemedi. Ayarlar > SMS API (gönderim açık, sağlayıcı, alıcı telefon) ve sunucu loglarını kontrol edin.")
                    ]);
                }
            }
            else
            {
                tracked.CitizenTerminalMessageReleasedAtUtc = DateTimeOffset.UtcNow;
            }

            var eventTime = DateTimeOffset.UtcNow;
            _dbContext.AuditLogs.Add(new AuditLog
            {
                AuditLogId = Guid.NewGuid(),
                TenantId = tenantId,
                EntityType = nameof(Job),
                EntityId = job.JobId.ToString(),
                Action = alreadySent
                    ? CitizenMessageApprovalAccess.EDevletReplySentAction
                    : "CitizenMessageApprovalReleased",
                ActorUserId = actor.UserId,
                ActorDisplayName = actor.DisplayName,
                EventTimeUtc = eventTime,
                StatusAtEvent = job.Status.ToString(),
                Notes = edevletNote,
                Details = edevletNote,
            });
            // İlk tıklama Mesaj Onayı'ndaki Mesajı Onayla'dır. Cevap Onayı listesi bu
            // kaydı görünce talebi Onay Bekleyen'e alır; Cevabı Gönder ikinci tıklamadır.
            if (!alreadySent)
            {
                _dbContext.AuditLogs.Add(new AuditLog
                {
                    AuditLogId = Guid.NewGuid(),
                    TenantId = tenantId,
                    EntityType = nameof(Job),
                    EntityId = job.JobId.ToString(),
                    Action = CitizenMessageApprovalAccess.EDevletReplyQueuedAction,
                    ActorUserId = actor.UserId,
                    ActorDisplayName = actor.DisplayName,
                    EventTimeUtc = eventTime,
                    StatusAtEvent = job.Status.ToString(),
                    Notes = edevletNote,
                    Details = edevletNote,
                });
            }
            await _dbContext.SaveChangesAsync(cancellationToken);
            return true;
        }

        var note = await CitizenMessageApprovalNoteResolver.ResolveAsync(_dbContext, tenantId, job, cancellationToken);
        if (string.IsNullOrWhiteSpace(note))
        {
            throw new ValidationException([
                new FluentValidation.Results.ValidationFailure(
                    nameof(request.JobId),
                    "Vatandaşa gönderilecek mesajın notu boş olamaz. Lütfen önce Notu Düzenle ile bir not girin.")
            ]);
        }

        // Operatör Sms Onayı ikinci kez aynı endpoint'i çağırır (gerçek SMS). Yönetici
        // "Mesajı Onayla" notunu ezmemek için serbest bırakılmış talebe ikinci
        // CitizenMessageApprovalReleased yazılmaz.
        var alreadyReleased = job.CitizenTerminalMessageReleasedAtUtc is not null;

        // Yönetici ilk "Mesajı Onayla": ActorUserId verilmez ki ReleasedAtUtc basılsın ve
        // operatör WA kuyruğu açılsın. SMS ikinci adımında operatör birimi için ActorUserId (#3753/#3761).
        var released = await _citizenJobStatusNotifier.ReleaseTerminalMessagesAsync(
            tenantId,
            job.JobId,
            alreadyReleased ? request.ActorUserId : null,
            cancellationToken);
        if (!released)
        {
            throw new ValidationException([
                new FluentValidation.Results.ValidationFailure(
                    nameof(request.JobId),
                    "Vatandaşa SMS gönderilemedi. Ayarlar > SMS API (gönderim açık, sağlayıcı, alıcı telefon) ve sunucu loglarını kontrol edin.")
            ]);
        }

        if (!alreadyReleased)
        {
            _dbContext.AuditLogs.Add(new AuditLog
            {
                AuditLogId = Guid.NewGuid(),
                TenantId = tenantId,
                EntityType = nameof(Job),
                EntityId = job.JobId.ToString(),
                Action = "CitizenMessageApprovalReleased",
                ActorUserId = actor.UserId,
                ActorDisplayName = actor.DisplayName,
                EventTimeUtc = DateTimeOffset.UtcNow,
                StatusAtEvent = job.Status.ToString(),
                Notes = note,
                Details = note,
            });
            await _dbContext.SaveChangesAsync(cancellationToken);
        }
        else
        {
            _dbContext.AuditLogs.Add(new AuditLog
            {
                AuditLogId = Guid.NewGuid(),
                TenantId = tenantId,
                EntityType = nameof(Job),
                EntityId = job.JobId.ToString(),
                Action = "CitizenTerminalSmsSent",
                ActorUserId = actor.UserId,
                ActorDisplayName = actor.DisplayName,
                EventTimeUtc = DateTimeOffset.UtcNow,
                StatusAtEvent = job.Status.ToString(),
                Notes = note,
                Details = note,
            });
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        return true;
    }
}
