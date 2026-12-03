using CityCommunicationCenter.Domain.Enums;
using WorkflowTaskStatus = CityCommunicationCenter.Domain.Enums.TaskStatus;

namespace CityCommunicationCenter.Application.Features.CitizenMessageApprovals;

/// <summary>
/// Terminal vatandaş talebinin görüntülenecek/gönderilecek notunu çözer — tamamlanmışta son
/// tamamlanan görevin notu, iptalde talep iptal nedeni (veya son iptal edilen görevin notu),
/// <c>CitizenJobStatusNotifier.EnqueueTerminalFollowUpsAsync</c> ile aynı öncelik sırasıyla (card #2039).
/// </summary>
internal static class CitizenMessageApprovalNoteResolver
{
    private const string ReleasedAction = "CitizenMessageApprovalReleased";
    private const string TerminalSmsSentAction = "CitizenTerminalSmsSent";
    private const string ReopenedAction = "CitizenMessageJobReopenedToProcessingReceived";
    private const string CompletionNoteEditedAction = "CitizenMessageApprovalCompletionNoteEdited";
    private const string CancelNoteEditedAction = "CitizenMessageApprovalCancelNoteEdited";
    private const string TaskCompletedAction = "TaskCompleted";

    public static async Task<string?> ResolveAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Job job,
        CancellationToken cancellationToken)
    {
        if (job.Status is JobStatus.Cancelled or JobStatus.Rejected)
        {
            if (!string.IsNullOrWhiteSpace(job.CancelReason))
            {
                return job.CancelReason;
            }

            if (job.Status == JobStatus.Rejected)
            {
                return null;
            }

            return await dbContext.Tasks
                .AsNoTracking()
                .Where(t => t.TenantId == tenantId
                    && t.JobId == job.JobId
                    && t.CurrentStatus == WorkflowTaskStatus.Cancelled)
                .OrderByDescending(t => t.UpdatedAtUtc)
                .Select(t => t.RevisionReason)
                .FirstOrDefaultAsync(cancellationToken);
        }

        if (job.Status == JobStatus.Completed)
        {
            return await dbContext.Tasks
                .AsNoTracking()
                .Where(t => t.TenantId == tenantId
                    && t.JobId == job.JobId
                    && (t.CompletedAtUtc != null || t.CurrentStatus == WorkflowTaskStatus.Completed))
                .OrderByDescending(t => t.CompletedAtUtc ?? t.UpdatedAtUtc)
                .Select(t => t.Notes)
                .FirstOrDefaultAsync(cancellationToken)
                ?? await dbContext.Tasks
                    .AsNoTracking()
                    .Where(t => t.TenantId == tenantId && t.JobId == job.JobId)
                    .OrderByDescending(t => t.UpdatedAtUtc)
                    .Select(t => t.Notes)
                    .FirstOrDefaultAsync(cancellationToken);
        }

        return null;
    }

    /// <summary>
    /// Yöneticinin "Mesajı Onayla" anındaki onay notu — operatör Sms Onayı / WA düzenlemesi
    /// sonrası görev notu değişse bile Tamamlama Notu olarak sabit kalır (#2528).
    /// Operatör SMS gönderimi ikinci <c>CitizenMessageApprovalReleased</c> yazmış olabilir;
    /// bu yüzden son kayıt değil, mevcut döngüdeki ilk yönetici onayı alınır.
    /// </summary>
    public static async Task<string?> ResolveReleasedApprovalNoteAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        CancellationToken cancellationToken)
    {
        var cycle = await GetCycleBoundsAsync(dbContext, tenantId, jobId, cancellationToken);
        var releasedNote = await QueryReleasedInCycle(dbContext, tenantId, jobId, cycle.ReopenedAt)
            .OrderBy(audit => audit.EventTimeUtc)
            .Select(audit => audit.Notes ?? audit.Details)
            .FirstOrDefaultAsync(cancellationToken);
        if (!string.IsNullOrWhiteSpace(releasedNote))
        {
            return releasedNote.Trim();
        }

        // Çağrı geçmişi: Released audit yokken operatör Sms Onayı task.Notes'u ezer.
        // Tamamlama, personelin/yöneticinin daha eski anlık görüntüsü olmalı.
        var cycleEdits = await QueryNoteEditsInCycle(dbContext, tenantId, jobId, cycle.ReopenedAt)
            .OrderBy(audit => audit.EventTimeUtc)
            .Select(audit => audit.Notes)
            .ToListAsync(cancellationToken);
        var firstEdit = FirstNonEmpty(cycleEdits);
        var lastEdit = LastNonEmpty(cycleEdits);
        if (firstEdit is not null
            && lastEdit is not null
            && !string.Equals(firstEdit, lastEdit, StringComparison.Ordinal))
        {
            return firstEdit;
        }

        var completedSnapshot = await ResolveTaskCompletedSnapshotAsync(
            dbContext, tenantId, jobId, cancellationToken);
        if (!string.IsNullOrWhiteSpace(completedSnapshot)
            && lastEdit is not null
            && !string.Equals(completedSnapshot, lastEdit, StringComparison.Ordinal))
        {
            return completedSnapshot;
        }

        return null;
    }

    /// <summary>
    /// Mesaj Onayı "Notu Düzenle": orijinal + güncel not + düzenleyen (#3905 / #3962).
    /// Görevlerim satır içi düzenlemesi (<c>TaskCompletionNoteEdited</c>) bu ayrımı açmaz;
    /// serbest bırakmadan sonraki outbound düzenlemesi de açmaz.
    /// </summary>
    public static async Task<CompletionNoteEditSplit> ResolveCompletionNoteEditSplitAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        CancellationToken cancellationToken)
    {
        var cycle = await GetCycleBoundsAsync(dbContext, tenantId, jobId, cancellationToken);
        var lastEdit = await QueryNoteEditsInCycle(dbContext, tenantId, jobId, cycle.ReopenedAt)
            .Where(audit => audit.Action == CompletionNoteEditedAction)
            .OrderByDescending(audit => audit.EventTimeUtc)
            .Select(audit => new { audit.Notes, audit.ActorDisplayName, audit.EventTimeUtc })
            .FirstOrDefaultAsync(cancellationToken);
        if (lastEdit is null || string.IsNullOrWhiteSpace(lastEdit.Notes))
        {
            return default;
        }

        var lastAssigneeEditAt = await ResolveLastAssigneeCompletionNoteEditAtAsync(
            dbContext, tenantId, jobId, cycle.ReopenedAt, cancellationToken);
        if (lastAssigneeEditAt is not null && lastAssigneeEditAt >= lastEdit.EventTimeUtc)
        {
            return default;
        }

        var firstReleased = await QueryReleasedInCycle(dbContext, tenantId, jobId, cycle.ReopenedAt)
            .OrderBy(audit => audit.EventTimeUtc)
            .Select(audit => new { audit.Notes, audit.Details, audit.EventTimeUtc })
            .FirstOrDefaultAsync(cancellationToken);
        if (firstReleased is not null && lastEdit.EventTimeUtc > firstReleased.EventTimeUtc)
        {
            return default;
        }

        var completedSnapshot = await ResolveTaskCompletedSnapshotAsync(
            dbContext, tenantId, jobId, cancellationToken);
        var firstEdit = await QueryNoteEditsInCycle(dbContext, tenantId, jobId, cycle.ReopenedAt)
            .Where(audit => audit.Action == CompletionNoteEditedAction)
            .OrderBy(audit => audit.EventTimeUtc)
            .Select(audit => audit.Notes)
            .FirstOrDefaultAsync(cancellationToken);
        var original = FirstNonEmpty([
            firstReleased?.Notes ?? firstReleased?.Details,
            completedSnapshot,
            firstEdit,
        ]);
        var updated = lastEdit.Notes.Trim();
        if (original is null || string.Equals(original, updated, StringComparison.Ordinal))
        {
            return default;
        }

        var editor = string.IsNullOrWhiteSpace(lastEdit.ActorDisplayName)
            ? null
            : lastEdit.ActorDisplayName.Trim();
        return new CompletionNoteEditSplit(original, updated, editor);
    }

    /// <summary>
    /// Operatörün Sms Onayı'da gönderdiği terminal SMS — grid Mesaj Onayı Yapan (#3669).
    /// Yönetici ilk <see cref="ReleasedAction"/> notunu ezmemek için ikinci release audit yazılmaz.
    /// </summary>
    public static async Task<string?> ResolveTerminalSmsSenderDisplayNameAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        CancellationToken cancellationToken)
    {
        var cycle = await GetCycleBoundsAsync(dbContext, tenantId, jobId, cancellationToken);
        var entityId = jobId.ToString();
        var smsAudit = dbContext.AuditLogs.AsNoTracking()
            .Where(audit => audit.TenantId == tenantId
                && audit.EntityId == entityId
                && audit.Action == TerminalSmsSentAction);
        if (cycle.ReopenedAt.HasValue)
        {
            smsAudit = smsAudit.Where(audit => audit.EventTimeUtc > cycle.ReopenedAt.Value);
        }

        var actor = await smsAudit
            .OrderByDescending(audit => audit.EventTimeUtc)
            .Select(audit => new { audit.ActorDisplayName, audit.ActorUserId })
            .FirstOrDefaultAsync(cancellationToken);
        if (actor is null)
        {
            return null;
        }

        if (!string.IsNullOrWhiteSpace(actor.ActorDisplayName))
        {
            return actor.ActorDisplayName.Trim();
        }

        if (!actor.ActorUserId.HasValue)
        {
            return null;
        }

        var actorName = await dbContext.Users.AsNoTracking()
            .Where(user => user.UserId == actor.ActorUserId.Value)
            .Select(user => user.DisplayName)
            .FirstOrDefaultAsync(cancellationToken);
        return string.IsNullOrWhiteSpace(actorName) ? null : actorName.Trim();
    }

    /// <summary>Mesajı Onayla yapan yönetici — Tamamlama/İptal Notu Onaylayan (#3490).</summary>
    public static async Task<string?> ResolveMessageApproverDisplayNameAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        CancellationToken cancellationToken,
        DateTimeOffset? terminalReleasedAtUtc = null)
    {
        var cycle = await GetCycleBoundsAsync(dbContext, tenantId, jobId, cancellationToken);
        var releaseAudit = await QueryReleasedInCycle(dbContext, tenantId, jobId, cycle.ReopenedAt)
            .OrderBy(audit => audit.EventTimeUtc)
            .Select(audit => new { audit.ActorDisplayName, audit.ActorUserId })
            .FirstOrDefaultAsync(cancellationToken);
        if (releaseAudit is null && terminalReleasedAtUtc.HasValue)
        {
            var entityId = jobId.ToString();
            var releasedBefore = terminalReleasedAtUtc.Value.AddMinutes(1);
            releaseAudit = await dbContext.AuditLogs.AsNoTracking()
                .Where(audit => audit.TenantId == tenantId
                    && audit.EntityId == entityId
                    && audit.Action == ReleasedAction
                    && audit.EventTimeUtc <= releasedBefore)
                .OrderByDescending(audit => audit.EventTimeUtc)
                .Select(audit => new { audit.ActorDisplayName, audit.ActorUserId })
                .FirstOrDefaultAsync(cancellationToken);
        }

        if (releaseAudit is null)
        {
            return null;
        }

        if (!string.IsNullOrWhiteSpace(releaseAudit.ActorDisplayName))
        {
            return releaseAudit.ActorDisplayName.Trim();
        }

        if (!releaseAudit.ActorUserId.HasValue)
        {
            return null;
        }

        var actorName = await dbContext.Users.AsNoTracking()
            .Where(user => user.UserId == releaseAudit.ActorUserId.Value)
            .Select(user => user.DisplayName)
            .FirstOrDefaultAsync(cancellationToken);
        return string.IsNullOrWhiteSpace(actorName) ? null : actorName.Trim();
    }

    /// <summary>
    /// İptal edilen vatandaş talebinin WA beklemede balonundaki Onaylayan Personel —
    /// İptal notunu giren / İptal Et aksiyonunu başlatan kullanıcı (card #3646 / #3652).
    /// </summary>
    public static async Task<string?> ResolveCancelledJobInitiatorDisplayNameAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        CancellationToken cancellationToken)
    {
        var cycle = await GetCycleBoundsAsync(dbContext, tenantId, jobId, cancellationToken);
        var entityId = jobId.ToString();
        var cancelAudit = dbContext.AuditLogs.AsNoTracking()
            .Where(audit => audit.TenantId == tenantId
                && audit.EntityType == nameof(Job)
                && audit.EntityId == entityId
                && audit.Action == "JobCancelled");
        if (cycle.ReopenedAt.HasValue)
        {
            cancelAudit = cancelAudit.Where(audit => audit.EventTimeUtc >= cycle.ReopenedAt.Value);
        }

        var actor = await cancelAudit
            .OrderByDescending(audit => audit.EventTimeUtc)
            .Select(audit => new { audit.ActorDisplayName, audit.ActorUserId })
            .FirstOrDefaultAsync(cancellationToken);
        if (actor is null)
        {
            return null;
        }

        if (!string.IsNullOrWhiteSpace(actor.ActorDisplayName))
        {
            return actor.ActorDisplayName.Trim();
        }

        if (!actor.ActorUserId.HasValue)
        {
            return null;
        }

        var actorName = await dbContext.Users.AsNoTracking()
            .Where(user => user.UserId == actor.ActorUserId.Value)
            .Select(user => user.DisplayName)
            .FirstOrDefaultAsync(cancellationToken);
        return string.IsNullOrWhiteSpace(actorName) ? null : actorName.Trim();
    }

    public readonly record struct OutboundDeliveryActors(string? EditorDisplayName, string? RelayerDisplayName);

    /// <summary>
    /// Düzenleme varsa yalnız düzenleyen. Düzenleme yoksa ve mesaj olduğu gibi gittiyse
    /// ileten operatör. İkisi de yoksa iptal başlatanı düzenleyen alanında bırakır.
    /// </summary>
    public static async Task<OutboundDeliveryActors> ResolveOutboundDeliveryActorsAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        Guid? socialMessageId,
        CancellationToken cancellationToken)
    {
        var editor = await ResolveActualOutboundEditorDisplayNameAsync(
            dbContext, tenantId, jobId, socialMessageId, cancellationToken);
        if (!string.IsNullOrWhiteSpace(editor))
        {
            return new OutboundDeliveryActors(editor, null);
        }

        var relayer = await ResolveSentOutboundRelayerDisplayNameAsync(
            dbContext, tenantId, jobId, socialMessageId, cancellationToken);
        if (!string.IsNullOrWhiteSpace(relayer))
        {
            return new OutboundDeliveryActors(null, relayer);
        }

        var fallback = await ResolveCancelledJobInitiatorDisplayNameAsync(
            dbContext, tenantId, jobId, cancellationToken);
        return new OutboundDeliveryActors(fallback, null);
    }

    /// <summary>
    /// Vatandaşa Giden Mesajı düzenleyen operatör — Mesaj Onayı not düzenleme veya WA
    /// beklemede balon düzenleme (#3655 / #3656).
    /// </summary>
    public static async Task<string?> ResolveOutboundEditorDisplayNameAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        Guid? socialMessageId,
        CancellationToken cancellationToken)
    {
        var actors = await ResolveOutboundDeliveryActorsAsync(
            dbContext, tenantId, jobId, socialMessageId, cancellationToken);
        return actors.EditorDisplayName;
    }

    private static async Task<string?> ResolveActualOutboundEditorDisplayNameAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        Guid? socialMessageId,
        CancellationToken cancellationToken)
    {
        var cycle = await GetCycleBoundsAsync(dbContext, tenantId, jobId, cancellationToken);
        var lastEditActor = await QueryNoteEditsInCycle(dbContext, tenantId, jobId, cycle.ReopenedAt)
            .OrderByDescending(audit => audit.EventTimeUtc)
            .Select(audit => new { audit.ActorDisplayName, audit.ActorUserId })
            .FirstOrDefaultAsync(cancellationToken);
        if (lastEditActor is not null)
        {
            if (!string.IsNullOrWhiteSpace(lastEditActor.ActorDisplayName))
            {
                return lastEditActor.ActorDisplayName.Trim();
            }

            if (lastEditActor.ActorUserId.HasValue)
            {
                var editedByUser = await dbContext.Users.AsNoTracking()
                    .Where(user => user.UserId == lastEditActor.ActorUserId.Value)
                    .Select(user => user.DisplayName)
                    .FirstOrDefaultAsync(cancellationToken);
                if (!string.IsNullOrWhiteSpace(editedByUser))
                {
                    return editedByUser.Trim();
                }
            }
        }

        if (socialMessageId.HasValue)
        {
            var editedByDisplayName = await dbContext.ConversationEntries.AsNoTracking()
                .Where(entry => entry.SocialMessageId == socialMessageId.Value
                    && entry.Direction == ConversationEntryDirection.Outbound
                    && entry.EditedByDisplayName != null)
                .OrderByDescending(entry => entry.EditedAtUtc ?? entry.SentAt)
                .Select(entry => entry.EditedByDisplayName)
                .FirstOrDefaultAsync(cancellationToken);
            if (!string.IsNullOrWhiteSpace(editedByDisplayName))
            {
                return editedByDisplayName.Trim();
            }
        }

        return null;
    }

    private static async Task<string?> ResolveSentOutboundRelayerDisplayNameAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        Guid? socialMessageId,
        CancellationToken cancellationToken)
    {
        var jobStatus = await dbContext.Jobs.AsNoTracking()
            .Where(job => job.JobId == jobId && job.TenantId == tenantId)
            .Select(job => (JobStatus?)job.Status)
            .FirstOrDefaultAsync(cancellationToken);
        if (jobStatus is not (JobStatus.Completed or JobStatus.Cancelled or JobStatus.Rejected))
        {
            return null;
        }

        if (socialMessageId.HasValue)
        {
            var relayedBy = await dbContext.ConversationEntries.AsNoTracking()
                .Where(entry => entry.SocialMessageId == socialMessageId.Value
                    && entry.Direction == ConversationEntryDirection.Outbound
                    && entry.RelayedByDisplayName != null
                    && (entry.DeliveryStatus == ConversationDeliveryStatus.Sent
                        || entry.DeliveryStatus == ConversationDeliveryStatus.Delivered
                        || entry.DeliveryStatus == ConversationDeliveryStatus.Read))
                .OrderByDescending(entry => entry.SentAt)
                .Select(entry => entry.RelayedByDisplayName)
                .FirstOrDefaultAsync(cancellationToken);
            if (!string.IsNullOrWhiteSpace(relayedBy))
            {
                return relayedBy.Trim();
            }
        }

        var jobKey = jobId.ToString();
        var smsActor = await dbContext.AuditLogs.AsNoTracking()
            .Where(audit => audit.TenantId == tenantId
                && audit.EntityType == nameof(Job)
                && audit.EntityId == jobKey
                && audit.Action == TerminalSmsSentAction)
            .OrderByDescending(audit => audit.EventTimeUtc)
            .Select(audit => audit.ActorDisplayName)
            .FirstOrDefaultAsync(cancellationToken);
        if (!string.IsNullOrWhiteSpace(smsActor))
        {
            return smsActor.Trim();
        }

        var releasedAt = await dbContext.Jobs.AsNoTracking()
            .Where(job => job.JobId == jobId && job.TenantId == tenantId)
            .Select(job => job.CitizenTerminalMessageReleasedAtUtc)
            .FirstOrDefaultAsync(cancellationToken);
        if (!releasedAt.HasValue)
        {
            return null;
        }

        var replyActor = await dbContext.AuditLogs.AsNoTracking()
            .Where(audit => audit.TenantId == tenantId
                && audit.EntityType == nameof(Job)
                && audit.EntityId == jobKey
                && audit.Action == CitizenMessageApprovalAccess.EDevletReplySentAction
                && audit.EventTimeUtc >= releasedAt.Value)
            .OrderByDescending(audit => audit.EventTimeUtc)
            .Select(audit => audit.ActorDisplayName)
            .FirstOrDefaultAsync(cancellationToken);
        return string.IsNullOrWhiteSpace(replyActor) ? null : replyActor.Trim();
    }

    /// <summary>
    /// Cevabı Gönder sonrası e-Devlet vatandaş notu. Gönderilmeden önce boş döner.
    /// </summary>
    public static async Task<string?> ResolveEDevletSentReplyNoteAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        DateTimeOffset? releasedAtUtc,
        CancellationToken cancellationToken)
    {
        if (!releasedAtUtc.HasValue)
        {
            return null;
        }

        var note = await dbContext.AuditLogs.AsNoTracking()
            .Where(audit => audit.TenantId == tenantId
                && audit.EntityType == nameof(Job)
                && audit.EntityId == jobId.ToString()
                && audit.Action == CitizenMessageApprovalAccess.EDevletReplySentAction
                && audit.EventTimeUtc >= releasedAtUtc.Value)
            .OrderByDescending(audit => audit.EventTimeUtc)
            .Select(audit => audit.Notes)
            .FirstOrDefaultAsync(cancellationToken);
        return string.IsNullOrWhiteSpace(note) ? null : note.Trim();
    }

    /// <summary>
    /// Vatandaş Bilgi Listesi detay popup'ında "Vatandaşa Giden Mesaj" alanı.
    /// WhatsApp: operatör bekleyen balonu düzenler (görev notu değişmez) → konuşma kaydı.
    /// SMS: operatör Sms Onayı'nda Notu Düzenle görev notunu ezer → serbest bırakmadan
    /// <b>sonraki</b> NoteEdited veya iletilen SMS gövdesindeki terminal not.
    /// Canlı <c>task.Notes</c> Tamamlama ile karışmasın diye <see cref="ResolveAsync"/> kullanılmaz.
    /// </summary>
    public static async Task<string?> ResolveOutboundDisplayNoteAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Job job,
        SocialChannel channel,
        Guid socialMessageId,
        string? responseContent,
        CancellationToken cancellationToken)
    {
        var cycle = await GetCycleBoundsAsync(dbContext, tenantId, job.JobId, cancellationToken);
        var firstReleasedAt = await QueryReleasedInCycle(dbContext, tenantId, job.JobId, cycle.ReopenedAt)
            .OrderBy(audit => audit.EventTimeUtc)
            .Select(audit => (DateTimeOffset?)audit.EventTimeUtc)
            .FirstOrDefaultAsync(cancellationToken)
            ?? job.CitizenTerminalMessageReleasedAtUtc;

        var postReleaseEdits = QueryNoteEditsInCycle(dbContext, tenantId, job.JobId, cycle.ReopenedAt);
        if (firstReleasedAt.HasValue)
        {
            var releasedAt = firstReleasedAt.Value;
            postReleaseEdits = postReleaseEdits.Where(audit => audit.EventTimeUtc > releasedAt);
        }

        var lastPostReleaseEdit = await postReleaseEdits
            .OrderByDescending(audit => audit.EventTimeUtc)
            .Select(audit => audit.Notes)
            .FirstOrDefaultAsync(cancellationToken);

        if (channel == SocialChannel.Phone)
        {
            // #3356: Operatör notu düzenlese bile alan yalnız SMS iletildikten sonra görünür.
            if (string.IsNullOrWhiteSpace(responseContent))
            {
                return null;
            }

            // Çağrı: SocialMessages.ResponseContent son giden SMS'tir. Yapılmakta / İşleme Alındı
            // gövdesi "Saygılarımızla" ile biter; bu kuyruk terminal mesaj değildir (VT-2026-136).
            var isTerminalSms = IsTerminalCitizenStatusOutboundBody(responseContent);
            var isCancelSms = job.Status is JobStatus.Cancelled or JobStatus.Rejected
                && (isTerminalSms || HasCancelOutboundNoteLabel(responseContent));
            if (!isTerminalSms && !isCancelSms)
            {
                return null;
            }

            if (!string.IsNullOrWhiteSpace(lastPostReleaseEdit))
            {
                var edited = job.Status is JobStatus.Cancelled or JobStatus.Rejected
                    ? ExtractCancelledOutboundDisplayNote(lastPostReleaseEdit)
                    : StripAutoTemplateNoteLabel(lastPostReleaseEdit);
                return OmitCourtesyClosing(edited);
            }

            var transmitted = job.Status is JobStatus.Cancelled or JobStatus.Rejected
                ? ExtractCancelledOutboundDisplayNote(responseContent)
                : ExtractTrailingTerminalNote(responseContent);
            return OmitCourtesyClosing(transmitted);
        }

        if (channel == SocialChannel.WhatsApp)
        {
            // #3356 reopen: Yönetici "Mesajı Onayla" sonrası Pending kuyruk oluşur; alan yalnız
            // operatör gerçekten ilettikten (Sent/Delivered/Read) sonra görünür. Release öncesi
            // otomatik durum yanıtları bu alana düşmesin.
            if (!firstReleasedAt.HasValue && job.Status is not JobStatus.Cancelled and not JobStatus.Rejected)
            {
                return null;
            }

            var releasedAt = firstReleasedAt ?? job.CitizenTerminalMessageReleasedAtUtc;
            // SentAt kuyruk anında release öncesi olabilir; iletim zamanı memory filtresinde (#3520/VT-2026-42).
            var outboundEntries = await dbContext.ConversationEntries.AsNoTracking()
                .Where(entry => entry.SocialMessageId == socialMessageId
                    && entry.Direction == ConversationEntryDirection.Outbound)
                .Select(entry => new
                {
                    entry.Content,
                    entry.DeliveryStatus,
                    entry.DeliveryStatusUpdatedAtUtc,
                    entry.SentAt,
                })
                .ToListAsync(cancellationToken);

            var hasPendingTerminalAfterRelease = releasedAt.HasValue && outboundEntries.Exists(entry =>
                entry.DeliveryStatus == ConversationDeliveryStatus.Pending
                && IsTerminalCitizenStatusOutboundBody(entry.Content)
                && (entry.DeliveryStatusUpdatedAtUtc ?? entry.SentAt) >= releasedAt.Value);

            foreach (var entry in outboundEntries
                .Where(entry => (entry.DeliveryStatus == ConversationDeliveryStatus.Sent
                        || entry.DeliveryStatus == ConversationDeliveryStatus.Delivered
                        || entry.DeliveryStatus == ConversationDeliveryStatus.Read)
                    && (!releasedAt.HasValue || (entry.DeliveryStatusUpdatedAtUtc ?? entry.SentAt) >= releasedAt.Value))
                .OrderByDescending(entry => entry.DeliveryStatusUpdatedAtUtc ?? entry.SentAt)
                .ThenByDescending(entry => entry.SentAt))
            {
                if (!IsTerminalCitizenStatusOutboundBody(entry.Content))
                {
                    continue;
                }

                var transmitted = job.Status is JobStatus.Cancelled or JobStatus.Rejected
                    ? ExtractCancelledOutboundDisplayNote(entry.Content)
                    : ExtractTrailingTerminalNote(entry.Content);
                if (!string.IsNullOrWhiteSpace(transmitted))
                {
                    return transmitted;
                }
            }

            // Terminal WA hâlâ Beklemede iken (veya iletilmemişken) alan boş kalır (#VT-2026-62).
            // Sonraki otomatik/basın yanıtları veya release sonrası not düzenlemeleri bu alanı doldurmaz.
            if (hasPendingTerminalAfterRelease)
            {
                return null;
            }

            // Görevsiz iptal: Mesajı Onayla audit'i SentAt'ten birkaç yüz ms sonra yazılabiliyor (VT-2026-36).
            // Operatör Not: satırını silerse tüm düzenlenmiş gövde gösterilir (#3524).
            if (job.Status is JobStatus.Cancelled or JobStatus.Rejected)
            {
                foreach (var entry in outboundEntries
                    .Where(item => item.DeliveryStatus == ConversationDeliveryStatus.Sent
                        || item.DeliveryStatus == ConversationDeliveryStatus.Delivered
                        || item.DeliveryStatus == ConversationDeliveryStatus.Read)
                    .OrderByDescending(item => item.DeliveryStatusUpdatedAtUtc ?? item.SentAt)
                    .ThenByDescending(item => item.SentAt))
                {
                    if (IsProcessingReceivedOutboundBody(entry.Content))
                    {
                        continue;
                    }

                    if (!IsTerminalCitizenStatusOutboundBody(entry.Content)
                        && !HasCancelOutboundNoteLabel(entry.Content))
                    {
                        continue;
                    }

                    var transmitted = ExtractCancelledOutboundDisplayNote(entry.Content);
                    if (!string.IsNullOrWhiteSpace(transmitted))
                    {
                        return transmitted;
                    }
                }

                foreach (var entry in outboundEntries
                    .Where(item => item.DeliveryStatus == ConversationDeliveryStatus.Sent
                        || item.DeliveryStatus == ConversationDeliveryStatus.Delivered
                        || item.DeliveryStatus == ConversationDeliveryStatus.Read)
                    .OrderByDescending(item => item.DeliveryStatusUpdatedAtUtc ?? item.SentAt)
                    .ThenByDescending(item => item.SentAt))
                {
                    if (IsProcessingReceivedOutboundBody(entry.Content)
                        || entry.Content.Contains("talebinizin durumu", StringComparison.OrdinalIgnoreCase))
                    {
                        continue;
                    }

                    var transmitted = ExtractCancelledOutboundDisplayNote(entry.Content);
                    if (!string.IsNullOrWhiteSpace(transmitted))
                    {
                        return transmitted;
                    }
                }
            }

            return null;
        }

        return null;
    }

    /// <summary>
    /// Ara durum otomatik yanıtları (Yapılmakta vb.) kuyrukta "Saygılarımızla" taşır;
    /// Vatandaşa Giden Mesaj yalnız terminal (Tamamlandı/İptal) gövdesinden çıkarılır (#VT-2026-99).
    /// </summary>
    internal static bool IsTerminalCitizenStatusOutboundBody(string content)
    {
        if (string.IsNullOrWhiteSpace(content))
        {
            return false;
        }

        string[] terminalStatuses = ["Tamamlandı", "Tamamlanmış", "İptal Edildi", "İptal"];
        foreach (var status in terminalStatuses)
        {
            if (content.Contains($"durumu \"{status}\"", StringComparison.Ordinal)
                || content.Contains($"durumu {status}", StringComparison.Ordinal))
            {
                return true;
            }
        }

        return false;
    }

    internal static string? ExtractTrailingTerminalNote(string content)
    {
        var trimmed = content.Replace("\r\n", "\n").TrimEnd();
        var separatorIndex = trimmed.LastIndexOf("\n\n", StringComparison.Ordinal);
        if (separatorIndex < 0)
        {
            // Tek satır sonu ayracı (#3512/#3518 — şablonda \n\n yoksa not çıkarılamıyordu).
            var singleLineIndex = trimmed.LastIndexOf('\n');
            if (singleLineIndex < 0)
            {
                return null;
            }

            var singleLineTail = trimmed[(singleLineIndex + 1)..].Trim();
            return string.IsNullOrWhiteSpace(singleLineTail) ? null : StripAutoTemplateNoteLabel(singleLineTail);
        }

        var tail = trimmed[(separatorIndex + 2)..].Trim();
        if (string.IsNullOrWhiteSpace(tail))
        {
            return null;
        }

        return StripAutoTemplateNoteLabel(tail);
    }

    internal static bool IsProcessingReceivedOutboundBody(string content)
    {
        if (string.IsNullOrWhiteSpace(content))
        {
            return false;
        }

        return content.Contains("durumu \"İşleme Alındı\"", StringComparison.Ordinal)
            || content.Contains("durumu İşleme Alındı", StringComparison.Ordinal);
    }

    internal static bool HasCancelOutboundNoteLabel(string content)
    {
        if (string.IsNullOrWhiteSpace(content))
        {
            return false;
        }

        var normalized = content.Replace("\r\n", "\n");
        string[] labels = ["Not:", "İptal Notu:", "İptal Nedeni:"];
        foreach (var label in labels)
        {
            if (normalized.Contains(label, StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }
        }

        return false;
    }

    /// <summary>
    /// İptal outbound: operatör <c>Not:</c> sonrası metni değiştirdiyse yalnız o parça;
    /// <c>Not:</c> tamamen silindiyse düzenlenmiş gövdenin tamamı (#3524).
    /// </summary>
    internal static string? ExtractCancelledOutboundDisplayNote(string content)
    {
        if (string.IsNullOrWhiteSpace(content))
        {
            return null;
        }

        var normalized = content.Replace("\r\n", "\n").Trim();
        string[] labels = ["Not:", "İptal Notu:", "İptal Nedeni:"];
        var lastLabelIndex = -1;
        var lastLabelLength = 0;
        foreach (var label in labels)
        {
            var index = normalized.LastIndexOf(label, StringComparison.OrdinalIgnoreCase);
            if (index > lastLabelIndex)
            {
                lastLabelIndex = index;
                lastLabelLength = label.Length;
            }
        }

        if (lastLabelIndex >= 0)
        {
            var after = normalized[(lastLabelIndex + lastLabelLength)..].Trim();
            if (!string.IsNullOrWhiteSpace(after))
            {
                return after;
            }

            var withoutLabel = normalized[..lastLabelIndex].Trim();
            return string.IsNullOrWhiteSpace(withoutLabel) ? null : withoutLabel;
        }

        return normalized;
    }

    /// <summary>
    /// Otomatik mesaj şablonundaki "Yapılan İş:" / iptal etiketi yalnız WA/SMS gövdesinedir;
    /// Vatandaşa Giden Mesaj alanında notun kendisi kalır (#3270).
    /// </summary>
    /// <summary>
    /// Şablon kapanışı ("Saygılarımızla") vatandaş mesajı değildir (#VT-2026-99 / VT-2026-136).
    /// </summary>
    internal static string? OmitCourtesyClosing(string? note)
    {
        if (string.IsNullOrWhiteSpace(note))
        {
            return null;
        }

        var normalized = note.Trim().TrimEnd('.', '!', ' ').ToLower(System.Globalization.CultureInfo.GetCultureInfo("tr-TR"));
        if (normalized is "saygılarımızla" or "saygılarla" or "iyi günler dileriz" or "iyi günler dileriz, saygılarımızla")
        {
            return null;
        }

        return note.Trim();
    }

    internal static string StripAutoTemplateNoteLabel(string note)
    {
        var trimmed = note.Trim();
        string[] prefixes = ["Yapılan İş:", "İptal Nedeni:", "İptal Notu:", "Not:"];
        foreach (var prefix in prefixes)
        {
            if (trimmed.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
            {
                return trimmed[prefix.Length..].Trim();
            }
        }

        return trimmed;
    }

    private static async Task<CycleBounds> GetCycleBoundsAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        CancellationToken cancellationToken)
    {
        var entityId = jobId.ToString();
        var reopenedAt = await dbContext.AuditLogs.AsNoTracking()
            .Where(audit => audit.TenantId == tenantId
                && audit.EntityId == entityId
                && audit.Action == ReopenedAction)
            .OrderByDescending(audit => audit.EventTimeUtc)
            .Select(audit => (DateTimeOffset?)audit.EventTimeUtc)
            .FirstOrDefaultAsync(cancellationToken);
        return new CycleBounds(reopenedAt);
    }

    private static IQueryable<AuditLog> QueryReleasedInCycle(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        DateTimeOffset? reopenedAt)
    {
        var entityId = jobId.ToString();
        var released = dbContext.AuditLogs.AsNoTracking()
            .Where(audit => audit.TenantId == tenantId
                && audit.EntityId == entityId
                && audit.Action == ReleasedAction);
        if (reopenedAt.HasValue)
        {
            var cycleStart = reopenedAt.Value;
            released = released.Where(audit => audit.EventTimeUtc > cycleStart);
        }

        return released;
    }

    private static IQueryable<AuditLog> QueryNoteEditsInCycle(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        DateTimeOffset? reopenedAt)
    {
        var entityId = jobId.ToString();
        var edits = dbContext.AuditLogs.AsNoTracking()
            .Where(audit => audit.TenantId == tenantId
                && audit.EntityId == entityId
                && (audit.Action == CompletionNoteEditedAction
                    || audit.Action == CancelNoteEditedAction));
        if (reopenedAt.HasValue)
        {
            var cycleStart = reopenedAt.Value;
            edits = edits.Where(audit => audit.EventTimeUtc > cycleStart);
        }

        return edits;
    }

    private const string AssigneeCompletionNoteEditedAction = "TaskCompletionNoteEdited";

    private static async Task<DateTimeOffset?> ResolveLastAssigneeCompletionNoteEditAtAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        DateTimeOffset? reopenedAt,
        CancellationToken cancellationToken)
    {
        var taskIds = await dbContext.Tasks.AsNoTracking()
            .Where(task => task.TenantId == tenantId && task.JobId == jobId)
            .Select(task => task.TaskId.ToString())
            .ToListAsync(cancellationToken);
        if (taskIds.Count == 0)
        {
            return null;
        }

        var edits = dbContext.AuditLogs.AsNoTracking()
            .Where(audit => audit.TenantId == tenantId
                && audit.EntityType == nameof(WorkTask)
                && taskIds.Contains(audit.EntityId)
                && audit.Action == AssigneeCompletionNoteEditedAction);
        if (reopenedAt.HasValue)
        {
            var cycleStart = reopenedAt.Value;
            edits = edits.Where(audit => audit.EventTimeUtc > cycleStart);
        }

        return await edits
            .OrderByDescending(audit => audit.EventTimeUtc)
            .Select(audit => (DateTimeOffset?)audit.EventTimeUtc)
            .FirstOrDefaultAsync(cancellationToken);
    }

    private static async Task<string?> ResolveTaskCompletedSnapshotAsync(
        IApplicationDbContext dbContext,
        Guid tenantId,
        Guid jobId,
        CancellationToken cancellationToken)
    {
        var taskIds = await dbContext.Tasks.AsNoTracking()
            .Where(task => task.TenantId == tenantId && task.JobId == jobId)
            .Select(task => task.TaskId.ToString())
            .ToListAsync(cancellationToken);
        if (taskIds.Count == 0)
        {
            return null;
        }

        var note = await dbContext.AuditLogs.AsNoTracking()
            .Where(audit => audit.TenantId == tenantId
                && audit.EntityType == nameof(WorkTask)
                && taskIds.Contains(audit.EntityId)
                && audit.Action == TaskCompletedAction)
            .OrderByDescending(audit => audit.EventTimeUtc)
            .Select(audit => audit.Notes ?? audit.Details)
            .FirstOrDefaultAsync(cancellationToken);
        return string.IsNullOrWhiteSpace(note) ? null : note.Trim();
    }

    private static string? FirstNonEmpty(IReadOnlyList<string?> values)
    {
        foreach (var value in values)
        {
            if (!string.IsNullOrWhiteSpace(value))
            {
                return value.Trim();
            }
        }

        return null;
    }

    private static string? LastNonEmpty(IReadOnlyList<string?> values)
    {
        for (var index = values.Count - 1; index >= 0; index--)
        {
            var value = values[index];
            if (!string.IsNullOrWhiteSpace(value))
            {
                return value.Trim();
            }
        }

        return null;
    }

    private readonly record struct CycleBounds(DateTimeOffset? ReopenedAt);
}

internal readonly record struct CompletionNoteEditSplit(
    string? OriginalNote,
    string? UpdatedNote,
    string? EditorDisplayName);
