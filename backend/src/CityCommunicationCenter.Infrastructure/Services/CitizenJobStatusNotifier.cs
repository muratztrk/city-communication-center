using CityCommunicationCenter.Application.Abstractions;
using CityCommunicationCenter.Application.Abstractions.SocialMedia;
using CityCommunicationCenter.Application.Common;
using CityCommunicationCenter.Application.Features.Admin;
using CityCommunicationCenter.Application.Features.Attachments;
using CityCommunicationCenter.Application.Features.Jobs;
using CityCommunicationCenter.Application.Features.Social;
using CityCommunicationCenter.Domain.Entities;
using CityCommunicationCenter.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace CityCommunicationCenter.Infrastructure.Services;

public sealed class CitizenJobStatusNotifier : ICitizenJobStatusNotifier
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ITenantSmsSettingsService _smsSettingsService;
    private readonly ISmsGateway _smsGateway;
    private readonly INotificationPushService? _notificationPushService;
    private readonly ISocialMediaClientFactory _clientFactory;
    private readonly IAttachmentContentProvider _attachmentContentProvider;
    private readonly string _uploadRootPath;
    private readonly ILogger<CitizenJobStatusNotifier> _logger;

    public CitizenJobStatusNotifier(
        IApplicationDbContext dbContext,
        ITenantSmsSettingsService smsSettingsService,
        ISmsGateway smsGateway,
        ISocialMediaClientFactory clientFactory,
        IAttachmentContentProvider attachmentContentProvider,
        IOptions<AttachmentStorageOptions> attachmentStorageOptions,
        ILogger<CitizenJobStatusNotifier> logger,
        INotificationPushService? notificationPushService = null)
    {
        _dbContext = dbContext;
        _smsSettingsService = smsSettingsService;
        _smsGateway = smsGateway;
        _clientFactory = clientFactory;
        _attachmentContentProvider = attachmentContentProvider;
        _uploadRootPath = attachmentStorageOptions.Value.UploadRootPath;
        _notificationPushService = notificationPushService;
        _logger = logger;
    }

    public async Task NotifyCreatedAsync(
        Guid tenantId,
        SocialMessage message,
        Job job,
        int taskCount,
        CancellationToken cancellationToken = default)
    {
        await NotifyCurrentStatusAsync(tenantId, message, job, taskCount, cancellationToken);
    }

    public Task QueueStatusChangedAsync(
        Guid tenantId,
        Guid jobId,
        string previousDisplayStatus,
        CancellationToken cancellationToken = default) =>
        NotifyStatusChangedAsync(tenantId, jobId, previousDisplayStatus, cancellationToken);

    public async Task NotifyStatusChangedAsync(
        Guid tenantId,
        Guid jobId,
        string previousDisplayStatus,
        CancellationToken cancellationToken = default)
    {
        var job = await _dbContext.Jobs.FirstOrDefaultAsync(
            entity => entity.JobId == jobId && entity.TenantId == tenantId,
            cancellationToken);
        if (job is null)
        {
            return;
        }

        var taskCount = await _dbContext.Tasks
            .AsNoTracking()
            .CountAsync(entity => entity.JobId == job.JobId && entity.TenantId == tenantId, cancellationToken);

        var utcNow = DateTimeOffset.UtcNow;
        var currentDisplayStatus = CitizenJobStatusLabelHelper.GetDisplayStatus(job, taskCount, utcNow);
        if (string.Equals(currentDisplayStatus, previousDisplayStatus, StringComparison.Ordinal))
        {
            return;
        }

        if (!IsSupportedAutoReplyStatus(currentDisplayStatus))
        {
            return;
        }

        var message = await _dbContext.SocialMessages.FirstOrDefaultAsync(
            entity => entity.TenantId == tenantId
                && (entity.JobId == job.JobId
                    || (job.SourceRefId.HasValue && entity.SocialMessageId == job.SourceRefId.Value)),
            cancellationToken);
        if (message is null)
        {
            if (job.SourceType == JobSourceType.EDevlet)
            {
                await SendEDevletCitizenSmsAsync(tenantId, job.JobId, terminal: false, terminalNote: null, cancellationToken);
            }

            return;
        }

        await NotifyCurrentStatusAsync(tenantId, message, job, taskCount, cancellationToken);
    }

    public async Task<bool> ReleaseTerminalMessagesAsync(
        Guid tenantId,
        Guid jobId,
        Guid? routingDepartmentUserId = null,
        CancellationToken cancellationToken = default)
    {
        var job = await _dbContext.Jobs.FirstOrDefaultAsync(
            entity => entity.JobId == jobId && entity.TenantId == tenantId,
            cancellationToken);
        if (job is null)
        {
            return false;
        }

        var utcNow = DateTimeOffset.UtcNow;
        var taskCount = await _dbContext.Tasks
            .AsNoTracking()
            .CountAsync(entity => entity.JobId == job.JobId && entity.TenantId == tenantId, cancellationToken);
        var statusLabel = CitizenJobStatusLabelHelper.GetDisplayStatus(job, taskCount, utcNow);
        if (!RequiresOperatorApproval(statusLabel))
        {
            if (job.CitizenTerminalMessageReleasedAtUtc is null)
            {
                job.CitizenTerminalMessageReleasedAtUtc = utcNow;
                await _dbContext.SaveChangesAsync(cancellationToken);
            }

            return true;
        }

        var message = await _dbContext.SocialMessages
            .Where(entity => entity.TenantId == tenantId
                && (entity.JobId == job.JobId
                    || (job.SourceRefId.HasValue && entity.SocialMessageId == job.SourceRefId.Value))
                && (entity.Channel == SocialChannel.WhatsApp || entity.Channel == SocialChannel.Phone))
            .OrderByDescending(entity => entity.ReceivedAtUtc)
            .FirstOrDefaultAsync(cancellationToken);
        if (message is not null)
        {
            message = await CitizenWhatsAppDeliveryTarget.ResolveDeliveryMessageAsync(
                _dbContext,
                tenantId,
                message,
                cancellationToken);
        }

        // Çağrı (Phone) iki aşamalı: 1) Yönetici "Vatandaşa Gönderilecek Mesaj Onayı" → release
        // bayrağı (SMS YOK). 2) Operatör "Sms Onayı" → gerçek SMS (#6a6ee0ee).
        if (message?.Channel == SocialChannel.Phone
            && job.CitizenTerminalMessageReleasedAtUtc is not null)
        {
            var template = await ResolveTemplateAsync(tenantId, job, taskCount, utcNow, message.Channel, cancellationToken);
            var departmentNames = await ResolveRoutingDepartmentNamesAsync(
                tenantId, job.JobId, routingDepartmentUserId, cancellationToken);
            var terminalNote = await ResolveTerminalNoteAsync(tenantId, job, statusLabel, cancellationToken);
            var content = CitizenJobStatusLabelHelper.BuildStatusMessage(
                message,
                job,
                taskCount,
                utcNow,
                template,
                departmentNames);
            content = EnsureBlankLineBeforeTargetDepartments(content, departmentNames);
            if (CitizenJobStatusLabelHelper.ContainsTerminalNoteToken(template))
            {
                content = CitizenJobStatusLabelHelper.ApplyTerminalNote(content, terminalNote);
            }
            else
            {
                content = AppendSmsTerminalNote(content, terminalNote);
            }

            return await SendSmsAsync(tenantId, message, content, statusLabel, cancellationToken);
        }

        if (job.CitizenTerminalMessageReleasedAtUtc is not null)
        {
            // WhatsApp: zaten serbest bırakılmış (idempotent).
            return true;
        }

        if (message is not null)
        {
            // Şablon yoksa BuildStatusMessage varsayılan metni kullanır; release yine Pending
            // kuyruğa düşmeli (card #2058 reopen — operatör WA ekranına iletilmeli).
            var template = await ResolveTemplateAsync(tenantId, job, taskCount, utcNow, message.Channel, cancellationToken);
            var departmentNames = await ResolveRoutingDepartmentNamesAsync(
                tenantId, job.JobId, routingDepartmentUserId, cancellationToken);
            var terminalNote = await ResolveTerminalNoteAsync(tenantId, job, statusLabel, cancellationToken);
            var content = CitizenJobStatusLabelHelper.BuildStatusMessage(
                message,
                job,
                taskCount,
                utcNow,
                template,
                departmentNames);
            var noteAlreadyApplied = CitizenJobStatusLabelHelper.ContainsTerminalNoteToken(template);
            content = EnsureBlankLineBeforeTargetDepartments(content, departmentNames);
            if (noteAlreadyApplied)
            {
                content = CitizenJobStatusLabelHelper.ApplyTerminalNote(content, terminalNote);
            }

            if (message.Channel == SocialChannel.WhatsApp)
            {
                // Terminal WA: {GönderilenBirim} öncesi boş satır (#6a6f24e7 reopen).
                var statusContentPrefix = content.TrimEnd();
                var jobMessageIds = await PendingTerminalOutboundSendGuard.ResolveJobMessageIdsAsync(
                    _dbContext,
                    tenantId,
                    job,
                    cancellationToken);
                if (jobMessageIds.Count == 0)
                {
                    jobMessageIds = [message.SocialMessageId];
                }

                var existingOutbound = await _dbContext.ConversationEntries
                    .AsNoTracking()
                    .Where(entry => jobMessageIds.Contains(entry.SocialMessageId)
                        && entry.Direction == ConversationEntryDirection.Outbound
                        && entry.DeliveryStatus != ConversationDeliveryStatus.Failed)
                    .Select(entry => new
                    {
                        entry.Content,
                        entry.SenderLabel,
                        entry.DeliveryStatus,
                    })
                    .ToListAsync(cancellationToken);
                var terminalPendingAlreadyQueued = existingOutbound.Exists(entry =>
                    entry.DeliveryStatus == ConversationDeliveryStatus.Pending
                    && ConversationEntrySenderLabelHelper.IsAutomaticOutbound(
                        ConversationEntryDirection.Outbound,
                        entry.DeliveryStatus,
                        entry.SenderLabel,
                        entry.Content)
                    && ConversationEntrySenderLabelHelper.IsTerminalCitizenStatusOutboundContent(entry.Content));
                var alreadyCreated = terminalPendingAlreadyQueued
                    || existingOutbound.Exists(entry =>
                        entry.Content == content
                        || entry.Content == statusContentPrefix
                        || entry.Content.StartsWith(statusContentPrefix + "\n\n", StringComparison.Ordinal));
                if (!alreadyCreated)
                {
                    await SendWhatsAppAsync(
                        tenantId,
                        message,
                        job,
                        content,
                        statusLabel,
                        utcNow,
                        cancellationToken,
                        noteAlreadyApplied,
                        departmentNames);
                }
                else
                {
                    // Durum mesajı zaten varsa not/ek follow-up yine kuyruğa alınsın.
                    var tenantName = await _dbContext.Tenants
                        .AsNoTracking()
                        .Where(t => t.TenantId == tenantId)
                        .Select(t => t.MunicipalityName)
                        .FirstOrDefaultAsync(cancellationToken) ?? "Belediye";
                    await EnqueueTerminalFollowUpsAsync(
                        tenantId,
                        message,
                        job,
                        statusLabel,
                        tenantName,
                        utcNow,
                        cancellationToken,
                        departmentNames);
                }
            }
            // Phone: yönetici onayı yalnız bayrağı basar; SMS operatör Sms Onayı'nda gider.
        }

        // İptal/tamamlama onay kuyruğu: cancel yolu routingDepartmentUserId ile çağrılır;
        // ReleasedAtUtc yalnızca yönetici "Mesajı Onayla" ile set edilir (#3731).
        // Çağrı görevsiz iptal: Sms Onayı kuyruğu için bayrak (#3753).
        var shouldSetReleasedAt = !RequiresOperatorApproval(statusLabel) || !routingDepartmentUserId.HasValue;
        if (!shouldSetReleasedAt
            && message?.Channel == SocialChannel.Phone
            && taskCount == 0)
        {
            shouldSetReleasedAt = true;
        }

        if (shouldSetReleasedAt)
        {
            job.CitizenTerminalMessageReleasedAtUtc = DateTimeOffset.UtcNow;
        }

        await _dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    private async Task NotifyCurrentStatusAsync(
        Guid tenantId,
        SocialMessage message,
        Job job,
        int taskCount,
        CancellationToken cancellationToken)
    {
        if (!JobCitizenRequestHelper.IsCitizenRequest(job))
        {
            return;
        }

        if (message.Channel is not (SocialChannel.WhatsApp or SocialChannel.Phone))
        {
            return;
        }

        var sourceMessageId = message.SocialMessageId;
        message = await CitizenWhatsAppDeliveryTarget.ResolveDeliveryMessageAsync(
            _dbContext,
            tenantId,
            message,
            cancellationToken);
        if (message.SocialMessageId != sourceMessageId)
        {
            _logger.LogInformation(
                "Routing citizen status for Job {JobId} to unanswered WhatsApp thread {WhatsAppMessageId} instead of {SourceMessageId}",
                job.JobId,
                message.SocialMessageId,
                sourceMessageId);
        }

        var utcNow = DateTimeOffset.UtcNow;
        var statusLabelForDeferralCheck = CitizenJobStatusLabelHelper.GetDisplayStatus(job, taskCount, utcNow);
        if (RequiresOperatorApproval(statusLabelForDeferralCheck))
        {
            // Terminal (Tamamlanmış/İptal) otomatik mesajlar artık burada otomatik kuyruğa girmez;
            // Manager/CRM "Vatandaşa Gönderilecek Mesaj Onayı" ekranından `Mesajı Gönder` ile
            // ReleaseTerminalMessagesAsync çağırana kadar bekletilir (card #2039).
            _logger.LogInformation(
                "Deferring citizen terminal status message for Job {JobId} until Manager/CRM release ({StatusLabel})",
                job.JobId,
                statusLabelForDeferralCheck);
            return;
        }

        var template = await ResolveTemplateAsync(tenantId, job, taskCount, utcNow, message.Channel, cancellationToken);
        if (template is null)
        {
            return;
        }

        var targetDepartmentNames = await _dbContext.JobDepartments
            .AsNoTracking()
            .Where(link => link.TenantId == tenantId
                && link.JobId == job.JobId
                && link.Role == JobDepartmentRole.Target
                && link.ApprovalStatus != JobApprovalStatus.Rejected)
            .OrderBy(link => link.Department.Name)
            .Select(link => link.Department.Name)
            .Distinct()
            .ToListAsync(cancellationToken);
        var departmentNames = string.Join(", ", targetDepartmentNames);
        var content = CitizenJobStatusLabelHelper.BuildStatusMessage(
            message,
            job,
            taskCount,
            utcNow,
            template,
            departmentNames);
        // Non-terminal: token kalırsa vatandaşa ham chip gitmesin (#3239).
        content = CitizenJobStatusLabelHelper.ApplyTerminalNote(content, string.Empty);
        var statusLabel = CitizenJobStatusLabelHelper.GetDisplayStatus(job, taskCount, utcNow);

        if (message.Channel == SocialChannel.WhatsApp)
        {
            // WA non-terminal: birim öncesi boş satır (#6a6f2518) — duplicate kontrolünden önce.
            content = EnsureBlankLineBeforeTargetDepartments(content, departmentNames);
            var statusContentPrefix = content.TrimEnd();
            var alreadyCreated = await _dbContext.ConversationEntries
                .AsNoTracking()
                .AnyAsync(
                    entry => entry.SocialMessageId == message.SocialMessageId
                        && entry.Direction == ConversationEntryDirection.Outbound
                        && (entry.Content == content
                            || entry.Content == statusContentPrefix
                            || entry.Content.StartsWith(statusContentPrefix + "\n\n"))
                        && entry.DeliveryStatus != ConversationDeliveryStatus.Failed,
                    cancellationToken);
            if (alreadyCreated)
            {
                _logger.LogInformation(
                    "Skipping duplicate automatic WhatsApp status message for SocialMessage {SocialMessageId}, status {StatusLabel}",
                    message.SocialMessageId,
                    statusLabel);
                return;
            }

            await SendWhatsAppAsync(
                tenantId,
                message,
                job,
                content,
                statusLabel,
                utcNow,
                cancellationToken,
                skipTerminalNoteAppend: false,
                headerDepartmentNames: departmentNames);
            return;
        }

        // Phone non-terminal (İşleme Alındı / Yapılmakta) — not yok; birim öncesi boş satır (#6a6f19af).
        // Terminal Phone SMS bu yoldan gelmez (RequiresOperatorApproval defer); release yolunda not eklenir.
        content = EnsureBlankLineBeforeTargetDepartments(content, departmentNames);
        await SendSmsAsync(tenantId, message, content, statusLabel, cancellationToken);
    }

    /// <summary>VT iptal beklemede mesajında {GönderilenBirim} = operatör birimi (#3654).</summary>
    private async Task<string> ResolveRoutingDepartmentNamesAsync(
        Guid tenantId,
        Guid jobId,
        Guid? routingDepartmentUserId,
        CancellationToken cancellationToken)
    {
        if (routingDepartmentUserId.HasValue)
        {
            var operatorDepartmentId = await _dbContext.Users.AsNoTracking()
                .Where(user => user.UserId == routingDepartmentUserId.Value && user.TenantId == tenantId)
                .Select(user => (Guid?)user.DepartmentId)
                .FirstOrDefaultAsync(cancellationToken);
            if (operatorDepartmentId is Guid departmentId && departmentId != Guid.Empty)
            {
                var operatorDepartmentName = await _dbContext.Departments.AsNoTracking()
                    .Where(department => department.DepartmentId == departmentId
                        && department.TenantId == tenantId)
                    .Select(department => department.Name)
                    .FirstOrDefaultAsync(cancellationToken);
                if (!string.IsNullOrWhiteSpace(operatorDepartmentName))
                {
                    return operatorDepartmentName.Trim();
                }
            }
        }

        var targetDepartmentNames = await _dbContext.JobDepartments
            .AsNoTracking()
            .Where(link => link.TenantId == tenantId
                && link.JobId == jobId
                && link.Role == JobDepartmentRole.Target
                && link.ApprovalStatus != JobApprovalStatus.Rejected)
            .OrderBy(link => link.Department.Name)
            .Select(link => link.Department.Name)
            .Distinct()
            .ToListAsync(cancellationToken);
        return string.Join(", ", targetDepartmentNames);
    }

    /// <summary>
    /// Çağrı SMS: {GönderilenBirim} değerinden önce 1 boş satır (#6a6f0928).
    /// </summary>
    internal static string EnsureBlankLineBeforeTargetDepartments(string content, string? targetDepartments)
    {
        if (string.IsNullOrWhiteSpace(content) || string.IsNullOrWhiteSpace(targetDepartments))
        {
            return content;
        }

        var departments = targetDepartments.Trim();
        var idx = content.LastIndexOf(departments, StringComparison.Ordinal);
        if (idx <= 0)
        {
            return content;
        }

        var before = content[..idx].TrimEnd();
        if (before.EndsWith('\n'))
        {
            return content;
        }

        return before + "\n\n" + content[idx..];
    }

    /// <summary>
    /// Çağrı SMS terminal notu: boş satır + not metni (#6a6f234d — "Not" etiketi yok).
    /// </summary>
    internal static string AppendSmsTerminalNote(string content, string? note)
    {
        if (string.IsNullOrWhiteSpace(note))
        {
            return content;
        }

        return $"{content.TrimEnd()}\n\n{TurkishText.EnsureLeadingCapital(note.Trim())}";
    }

    private async Task<string?> ResolveTemplateAsync(
        Guid tenantId,
        Job job,
        int taskCount,
        DateTimeOffset utcNow,
        SocialChannel channel,
        CancellationToken cancellationToken)
    {
        var raw = await _dbContext.TenantSettings
            .AsNoTracking()
            .Where(setting => setting.TenantId == tenantId)
            .Select(setting => setting.CitizenAutoReplyTemplatesJson)
            .FirstOrDefaultAsync(cancellationToken);
        var templates = CitizenAutoReplyTemplateJson.ParseOrDefault(raw);
        var statusLabel = CitizenJobStatusLabelHelper.GetDisplayStatus(job, taskCount, utcNow);
        if (channel == SocialChannel.Phone
            && statusLabel == "İşleme Alındı"
            && !templates.SmsProcessingReceivedIsEnabled)
        {
            return null;
        }

        if (statusLabel == "Yapılmakta" && !templates.InProgressIsEnabled)
        {
            return null;
        }

        return statusLabel switch
        {
            "İşleme Alındı" => templates.ResolveProcessingReceivedTemplate(channel),
            "Yapılmakta" => templates.InProgress,
            "Plana Alındı" => templates.PlannedTemplate,
            "Tamamlanmış" or "Tamamlandı" => templates.Completed,
            "İptal" or "İptal Edildi" => templates.Cancelled,
            _ => null,
        };
    }

    /// <summary>Hitap durum bazlıdır; durumun kendi satırı boşsa tenant genel hitabına düşer.</summary>
    private async Task<string> ResolveGreetingAsync(
        Guid tenantId,
        string statusLabel,
        SocialChannel channel,
        CancellationToken cancellationToken)
    {
        var raw = await _dbContext.TenantSettings
            .AsNoTracking()
            .Where(setting => setting.TenantId == tenantId)
            .Select(setting => setting.CitizenAutoReplyTemplatesJson)
            .FirstOrDefaultAsync(cancellationToken);
        return CitizenAutoReplyTemplateJson.ParseOrDefault(raw).GreetingFor(statusLabel, channel);
    }

    private static bool IsSupportedAutoReplyStatus(string statusLabel) =>
        statusLabel is "İşleme Alındı" or "Yapılmakta" or "Plana Alındı" or "Tamamlanmış" or "Tamamlandı" or "İptal";

    private static bool RequiresOperatorApproval(string statusLabel) =>
        statusLabel is "Tamamlanmış" or "Tamamlandı" or "İptal";

    private async Task SendWhatsAppAsync(
        Guid tenantId,
        SocialMessage message,
        Job job,
        string content,
        string statusLabel,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken,
        bool skipTerminalNoteAppend = false,
        string? headerDepartmentNames = null)
    {
        var tenantName = await _dbContext.Tenants
            .AsNoTracking()
            .Where(t => t.TenantId == tenantId)
            .Select(t => t.MunicipalityName)
            .FirstOrDefaultAsync(cancellationToken) ?? "Belediye";

        var requireApproval = RequiresOperatorApproval(statusLabel);
        SocialMediaResult? sendResult = null;

        // Terminal notu: şablonda {Tamamlama Notu}/{İptal Notu} varsa BuildStatusMessage
        // zaten yerleştirdi (#3215). Eski şablonlarda token yoksa alta \n\n ile eklenir (#2103).
        var messageContent = content;
        if (requireApproval && !skipTerminalNoteAppend)
        {
            var terminalNote = await ResolveTerminalNoteAsync(tenantId, job, statusLabel, cancellationToken);
            messageContent = AppendSmsTerminalNote(content, terminalNote);
        }

        messageContent = CitizenOutboundGreeting.Ensure(
            messageContent,
            await ResolveGreetingAsync(tenantId, statusLabel, SocialChannel.WhatsApp, cancellationToken));

        var lastInboundAt = await WhatsAppServiceWindow.GetLastInboundAtUtcAsync(
            _dbContext,
            tenantId,
            message,
            cancellationToken);
        var windowOpen = WhatsAppServiceWindow.IsWindowOpen(lastInboundAt, utcNow);
        // 24s kapalı: serbest metin Meta'dan reddedilir. Failed balon yerine Beklemede kuyruk
        // — operatör Düzenle / Mesajı Gönder (#3912 r2).
        var queueForOperator = !requireApproval && !windowOpen;
        if (queueForOperator)
        {
            _logger.LogInformation(
                "Queueing automatic WhatsApp status for SocialMessage {SocialMessageId} ({StatusLabel}): 24h window closed",
                message.SocialMessageId,
                statusLabel);
        }

        if (!requireApproval && !queueForOperator)
        {
            var recipientPhone = await WhatsAppRecipientResolver.ResolveWhatsAppRecipientAsync(
                _dbContext,
                tenantId,
                message,
                cancellationToken);
            var client = _clientFactory.GetClient(SocialChannel.WhatsApp, tenantId);
            if (string.IsNullOrWhiteSpace(recipientPhone) || client is null)
            {
                sendResult = SocialMediaResult.Fail(string.IsNullOrWhiteSpace(recipientPhone)
                    ? "WhatsApp alıcı telefonu bulunamadı."
                    : "WhatsApp kanalı yapılandırılmadı.");
            }
            else
            {
                try
                {
                    sendResult = await client.SendMessageAsync(new SendMessageRequest
                    {
                        RecipientId = recipientPhone,
                        Message = messageContent,
                    }, cancellationToken);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(
                        ex,
                        "Automatic WhatsApp status message threw for SocialMessage {SocialMessageId}",
                        message.SocialMessageId);
                    sendResult = SocialMediaResult.Fail("WhatsApp gönderimi başarısız oldu.");
                }
            }
        }

        _dbContext.ConversationEntries.Add(new SocialConversationEntry
        {
            EntryId = Guid.NewGuid(),
            SocialMessageId = message.SocialMessageId,
            Direction = ConversationEntryDirection.Outbound,
            Content = messageContent,
            SentAt = utcNow,
            ExternalEntryId = sendResult?.MessageId,
            SenderLabel = ConversationEntrySenderLabelHelper.FormatAutomaticOutboundSenderLabel(
                tenantName,
                headerDepartmentNames),
            DeliveryStatus = requireApproval || queueForOperator
                ? ConversationDeliveryStatus.Pending
                : sendResult is { Success: true }
                    ? ConversationDeliveryStatus.Sent
                    : ConversationDeliveryStatus.Failed,
            DeliveryError = requireApproval || queueForOperator || sendResult is { Success: true } ? null : sendResult?.Error,
            DeliveryStatusUpdatedAtUtc = utcNow,
        });

        if (!requireApproval && !queueForOperator && sendResult is { Success: true })
        {
            message.ResponseContent = messageContent;
            message.RespondedAtUtc = utcNow;
            if (message.Status is SocialMessageStatus.New or SocialMessageStatus.Routed)
            {
                message.Status = SocialMessageStatus.Responded;
            }
        }
        else if (!requireApproval && !queueForOperator && sendResult is { Success: false })
        {
            _logger.LogWarning(
                "Automatic WhatsApp status message failed for SocialMessage {SocialMessageId}: {Error}",
                message.SocialMessageId,
                sendResult.Error);
        }

        if (requireApproval)
        {
            await EnqueueTerminalFollowUpsAsync(
                tenantId,
                message,
                job,
                statusLabel,
                tenantName,
                utcNow,
                cancellationToken,
                headerDepartmentNames);
        }

        WhatsAppMessagePayload? pendingPush = null;
        if (message.CitizenConversationId is Guid conversationId)
        {
            var conversation = await _dbContext.CitizenConversations
                .FirstOrDefaultAsync(
                    entity => entity.CitizenConversationId == conversationId && entity.TenantId == tenantId,
                    cancellationToken);
            if (conversation is not null)
            {
                if (utcNow > conversation.LastMessageAt)
                {
                    conversation.LastMessageAt = utcNow;
                }

                var isAutomaticOutbound = !requireApproval && !queueForOperator && sendResult is { Success: true };
                if (!isAutomaticOutbound)
                {
                    conversation.UnreadCount += 1;
                }

                pendingPush = new WhatsAppMessagePayload(
                    conversation.CitizenConversationId,
                    conversation.CitizenPhone,
                    conversation.CitizenName,
                    messageContent,
                    conversation.UnreadCount,
                    conversation.LastMessageAt,
                    IsAutomaticOutbound: isAutomaticOutbound);
            }
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        if (_notificationPushService is not null && pendingPush is not null)
        {
            await _notificationPushService.SendWhatsAppMessageToTenantAsync(
                tenantId,
                pendingPush,
                cancellationToken);
        }
    }

    private async Task<string?> ResolveTerminalNoteAsync(
        Guid tenantId,
        Job job,
        string statusLabel,
        CancellationToken cancellationToken)
    {
        var isCancelled = statusLabel is "İptal";
        string? note;
        if (isCancelled)
        {
            note = !string.IsNullOrWhiteSpace(job.CancelReason)
                ? job.CancelReason
                : await _dbContext.Tasks
                    .AsNoTracking()
                    .Where(t => t.TenantId == tenantId
                        && t.JobId == job.JobId
                        && t.CurrentStatus == Domain.Enums.TaskStatus.Cancelled)
                    .OrderByDescending(t => t.UpdatedAtUtc)
                    .Select(t => t.RevisionReason)
                    .FirstOrDefaultAsync(cancellationToken);
        }
        else
        {
            note = await _dbContext.Tasks
                    .AsNoTracking()
                    .Where(t => t.TenantId == tenantId
                        && t.JobId == job.JobId
                        && (t.CompletedAtUtc != null || t.CurrentStatus == Domain.Enums.TaskStatus.Completed))
                    .OrderByDescending(t => t.CompletedAtUtc ?? t.UpdatedAtUtc)
                    .Select(t => t.Notes)
                    .FirstOrDefaultAsync(cancellationToken)
                ?? await _dbContext.Tasks
                    .AsNoTracking()
                    .Where(t => t.TenantId == tenantId && t.JobId == job.JobId)
                    .OrderByDescending(t => t.UpdatedAtUtc)
                    .Select(t => t.Notes)
                    .FirstOrDefaultAsync(cancellationToken);
        }

        return TurkishText.EnsureLeadingCapital(note);
    }

    private async Task EnqueueTerminalFollowUpsAsync(
        Guid tenantId,
        SocialMessage message,
        Job job,
        string statusLabel,
        string tenantName,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken,
        string? headerDepartmentNames = null)
    {
        // Terminal not ayrı mesaj olarak eklenmez — durum mesajına gömülür (#2103).
        // Burada yalnız tamamlanma ekleri (medya) kuyruğa alınır.
        var isCancelled = statusLabel is "İptal";
        if (isCancelled)
        {
            return;
        }

        var completedTaskIds = await _dbContext.Tasks
            .AsNoTracking()
            .Where(t => t.TenantId == tenantId
                && t.JobId == job.JobId
                && t.CompletedAtUtc != null)
            .Select(t => t.TaskId)
            .ToListAsync(cancellationToken);

        var attachmentRows = completedTaskIds.Count > 0
            ? await _dbContext.Attachments
                .AsNoTracking()
                .Where(a => a.TenantId == tenantId
                    && a.EntityType == "Task"
                    && completedTaskIds.Contains(a.EntityId))
                .OrderBy(a => a.CreatedAtUtc)
                .ToListAsync(cancellationToken)
            : [];

        for (var index = 0; index < attachmentRows.Count; index++)
        {
            var attachment = attachmentRows[index];
            var entryId = Guid.NewGuid();
            var localMediaId = ConversationLocalMediaStore.BuildLocalMediaId(tenantId, entryId, attachment.FileName);
            var openResult = await _attachmentContentProvider.OpenReadAsync(attachment, cancellationToken);
            if (openResult is null)
            {
                _logger.LogWarning(
                    "Task attachment file missing for WhatsApp pending enqueue: {AttachmentId}",
                    attachment.AttachmentId);
                continue;
            }

            var tempPath = Path.Combine(Path.GetTempPath(), $"{entryId:N}{Path.GetExtension(attachment.FileName)}");
            try
            {
                await using (openResult.Stream)
                {
                    await using var tempStream = File.Create(tempPath);
                    await openResult.Stream.CopyToAsync(tempStream, cancellationToken);
                }

                await ConversationLocalMediaStore.SaveFromFileAsync(
                    _uploadRootPath,
                    localMediaId,
                    tempPath,
                    cancellationToken);
            }
            finally
            {
                if (File.Exists(tempPath))
                {
                    File.Delete(tempPath);
                }
            }

            _dbContext.ConversationEntries.Add(new SocialConversationEntry
            {
                EntryId = entryId,
                SocialMessageId = message.SocialMessageId,
                Direction = ConversationEntryDirection.Outbound,
                Content = ConversationEntrySenderLabelHelper.FormatAutomaticAttachmentContent(
                    attachment.FileName,
                    message.CitizenRequestNumber,
                    message.CitizenRequestNumberYear,
                    message.ReceivedAtUtc),
                SentAt = utcNow.AddMilliseconds(index + 1),
                SenderLabel = ConversationEntrySenderLabelHelper.FormatAutomaticOutboundSenderLabel(
                    tenantName,
                    headerDepartmentNames),
                MediaId = localMediaId,
                MediaMimeType = string.IsNullOrWhiteSpace(attachment.ContentType)
                    ? "application/octet-stream"
                    : attachment.ContentType,
                DeliveryStatus = ConversationDeliveryStatus.Pending,
                DeliveryStatusUpdatedAtUtc = utcNow,
            });
        }
    }

    private string? ResolveAttachmentFullPath(string relativeUrl)
    {
        if (string.IsNullOrWhiteSpace(relativeUrl))
        {
            return null;
        }

        var trimmed = relativeUrl.TrimStart('/');
        // RelativeUrl: /uploads/{tenant}/... ; UploadRootPath: .../uploads
        if (trimmed.StartsWith("uploads/", StringComparison.OrdinalIgnoreCase))
        {
            trimmed = trimmed["uploads/".Length..];
        }

        var candidate = Path.Combine(_uploadRootPath, trimmed.Replace('/', Path.DirectorySeparatorChar));
        if (File.Exists(candidate))
        {
            return candidate;
        }

        var contentRootSibling = Path.Combine(
            Path.GetDirectoryName(_uploadRootPath) ?? _uploadRootPath,
            relativeUrl.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
        return File.Exists(contentRootSibling) ? contentRootSibling : candidate;
    }

    public async Task<bool> SendEDevletCitizenSmsAsync(
        Guid tenantId,
        Guid jobId,
        bool terminal,
        string? terminalNote,
        CancellationToken cancellationToken = default)
    {
        try
        {
            return await SendEDevletCitizenSmsCoreAsync(tenantId, jobId, terminal, terminalNote, cancellationToken);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "e-Devlet vatandaş SMS'i gönderilemedi. JobId={JobId}", jobId);
            return false;
        }
    }

    private async Task<bool> SendEDevletCitizenSmsCoreAsync(
        Guid tenantId,
        Guid jobId,
        bool terminal,
        string? terminalNote,
        CancellationToken cancellationToken)
    {
        var job = await _dbContext.Jobs.FirstOrDefaultAsync(
            entity => entity.JobId == jobId && entity.TenantId == tenantId,
            cancellationToken);
        if (job is null || job.SourceType != JobSourceType.EDevlet || !JobCitizenRequestHelper.IsCitizenRequest(job))
        {
            return false;
        }

        if (!terminal && job.Status != JobStatus.Active)
        {
            return true;
        }

        var utcNow = DateTimeOffset.UtcNow;
        var taskCount = await _dbContext.Tasks
            .AsNoTracking()
            .CountAsync(entity => entity.JobId == job.JobId && entity.TenantId == tenantId, cancellationToken);
        var statusLabel = CitizenJobStatusLabelHelper.GetDisplayStatus(job, taskCount, utcNow);
        if (terminal)
        {
            if (!RequiresOperatorApproval(statusLabel))
            {
                return false;
            }
        }
        else if (!IsSupportedAutoReplyStatus(statusLabel) || RequiresOperatorApproval(statusLabel))
        {
            return true;
        }

        var template = await ResolveTemplateAsync(tenantId, job, taskCount, utcNow, SocialChannel.Phone, cancellationToken);
        if (template is null)
        {
            return !terminal;
        }

        var (number, year) = await ResolveEDevletRequestNumberAsync(tenantId, job, cancellationToken);
        var shell = new SocialMessage
        {
            SocialMessageId = Guid.NewGuid(),
            TenantId = tenantId,
            JobId = job.JobId,
            Channel = SocialChannel.Phone,
            CitizenHandle = job.CitizenPhone ?? string.Empty,
            CitizenRequestNumber = number,
            CitizenRequestNumberYear = year,
            ReceivedAtUtc = job.CreatedAtUtc,
        };
        var departmentNames = await ResolveRoutingDepartmentNamesAsync(tenantId, job.JobId, null, cancellationToken);
        var content = CitizenJobStatusLabelHelper.BuildStatusMessage(
            shell,
            job,
            taskCount,
            utcNow,
            template,
            departmentNames,
            terminal ? null : string.Empty);
        content = EnsureBlankLineBeforeTargetDepartments(content, departmentNames);
        if (terminal)
        {
            if (CitizenJobStatusLabelHelper.ContainsTerminalNoteToken(template))
            {
                content = CitizenJobStatusLabelHelper.ApplyTerminalNote(content, terminalNote);
            }
            else
            {
                content = AppendSmsTerminalNote(content, terminalNote);
            }
        }

        var smsSettings = await _smsSettingsService.GetSettingsAsync(tenantId, cancellationToken);
        if (!smsSettings.IsEnabled)
        {
            _logger.LogInformation("e-Devlet SMS atlandı (SMS kapalı). JobId={JobId}", job.JobId);
            return false;
        }

        var recipientPhone = await WhatsAppRecipientResolver.ResolveRecipientPhoneAsync(_dbContext, shell, cancellationToken);
        if (string.IsNullOrWhiteSpace(recipientPhone))
        {
            _logger.LogWarning("e-Devlet SMS alıcı telefonu yok. JobId={JobId}", job.JobId);
            return false;
        }

        var outboundContent = CitizenOutboundGreeting.Ensure(
            content,
            await ResolveGreetingAsync(tenantId, statusLabel, SocialChannel.Phone, cancellationToken));
        if (!smsSettings.LiveSendEnabled)
        {
            _logger.LogInformation(
                "SMS SIMULATION (gerçek gönderim kapalı) — e-Devlet Job {JobId}, alıcı {Phone}, metin: {Content}",
                job.JobId,
                recipientPhone,
                outboundContent);
            return false;
        }

        var preview = outboundContent.Length > 500 ? outboundContent[..500] : outboundContent;
        var alreadySent = await _dbContext.SmsOutboundLogs
            .AsNoTracking()
            .AnyAsync(log => log.TenantId == tenantId
                && log.JobId == job.JobId
                && log.Kind == SmsOutboundKind.CitizenStatus
                && log.Success
                && log.BodyPreview == preview,
                cancellationToken);
        if (alreadySent)
        {
            return true;
        }

        var requestNumber = ConversationEntrySenderLabelHelper.FormatCitizenRequestNumber(number, year, job.CreatedAtUtc);
        var result = await _smsGateway.SendAsync(
            tenantId,
            recipientPhone,
            outboundContent,
            new SmsSendContext(
                SmsOutboundKind.CitizenStatus,
                JobId: job.JobId,
                RequestNumber: requestNumber),
            cancellationToken);
        if (!result.Success)
        {
            _logger.LogWarning(
                "e-Devlet vatandaş SMS'i gönderilemedi. JobId={JobId}: {Message}",
                job.JobId,
                result.Message);
        }

        return result.Success;
    }

    private async Task<(int? Number, int? Year)> ResolveEDevletRequestNumberAsync(
        Guid tenantId,
        Job job,
        CancellationToken cancellationToken)
    {
        var basvuru = await _dbContext.EDevletBasvurular
            .AsNoTracking()
            .Where(entity => entity.TenantId == tenantId
                && entity.CitizenRequestNumber != null
                && (entity.JobId == job.JobId
                    || (job.SourceRefId.HasValue && entity.BasvuruId == job.SourceRefId.Value)))
            .Select(entity => new { entity.CitizenRequestNumber, entity.CitizenRequestNumberYear })
            .FirstOrDefaultAsync(cancellationToken);
        if (basvuru is not null)
        {
            return (basvuru.CitizenRequestNumber, basvuru.CitizenRequestNumberYear);
        }

        var notice = await _dbContext.BilgilendirmeIstekleri
            .AsNoTracking()
            .Where(entity => entity.TenantId == tenantId
                && entity.CitizenRequestNumber != null
                && (entity.JobId == job.JobId
                    || (job.SourceRefId.HasValue && entity.BilgilendirmeIstegiId == job.SourceRefId.Value)))
            .Select(entity => new { entity.CitizenRequestNumber, entity.CitizenRequestNumberYear })
            .FirstOrDefaultAsync(cancellationToken);
        return notice is null
            ? (null, null)
            : (notice.CitizenRequestNumber, notice.CitizenRequestNumberYear);
    }

    /// <returns>SMS gerçekten gönderildiyse <c>true</c>.</returns>
    private async Task<bool> SendSmsAsync(
        Guid tenantId,
        SocialMessage message,
        string content,
        string statusLabel,
        CancellationToken cancellationToken)
    {
        var smsSettings = await _smsSettingsService.GetSettingsAsync(tenantId, cancellationToken);
        if (!smsSettings.IsEnabled)
        {
            _logger.LogInformation(
                "SMS citizen status notification skipped (SMS disabled) for SocialMessage {SocialMessageId}",
                message.SocialMessageId);
            return false;
        }

        // WhatsApp ile aynı çözümleme sırası: vatandaş konuşmasındaki telefon → CitizenHandle.
        var recipientPhone = await WhatsAppRecipientResolver.ResolveRecipientPhoneAsync(
            _dbContext,
            message,
            cancellationToken);
        if (string.IsNullOrWhiteSpace(recipientPhone))
        {
            _logger.LogWarning(
                "SMS citizen status notification has no recipient phone for SocialMessage {SocialMessageId}",
                message.SocialMessageId);
            return false;
        }

        // Hitap ayarlardaki durum kutusundan gelir ve METNİN TAMAMI gider (kart #3214):
        // ağ geçidi artık hitap eklemiyor, aksi halde çok satırlı hitap tek satıra düşüyordu.
        var outboundContent = CitizenOutboundGreeting.Ensure(
            content,
            await ResolveGreetingAsync(tenantId, statusLabel, SocialChannel.Phone, cancellationToken));

        // Gerçek gönderim kapalı (simülasyon): sağlayıcıya çıkma, "gönderilecekti"yi logla.
        // Bilinçli olarak hiçbir şey işaretlenmez — mesaj yanıtlanmış sayılmaz, terminal
        // release açılmaz. Böylece anahtar açıldığında akış kaldığı yerden normal işler.
        if (!smsSettings.LiveSendEnabled)
        {
            _logger.LogInformation(
                "SMS SIMULATION (gerçek gönderim kapalı) — SocialMessage {SocialMessageId}, alıcı {Phone}, metin: {Content}",
                message.SocialMessageId,
                recipientPhone,
                outboundContent);
            return false;
        }

        // Tekrar gönderimi ATOMİK olarak engelle: SMS ücretli ve vatandaşa gidiyor. Önce
        // koşullu UPDATE ile "bu metni ben gönderiyorum" hakkı alınır; iki eşzamanlı durum
        // bildiriminden yalnız biri satırı günceller, diğeri 0 satır görüp çıkar. (Oku-sonra-yaz
        // yapsaydık ikisi de kontrolü geçip iki SMS gönderebilirdi.)
        var utcNow = DateTimeOffset.UtcNow;
        var previousResponseContent = message.ResponseContent;
        var previousRespondedAtUtc = message.RespondedAtUtc;
        // `content` de karşılaştırılır: hitap ağ geçidinde eklendiği dönemde satıra HİTAPSIZ metin
        // yazılmıştı. Yalnız `outboundContent`'e bakılsa, eski kayıtların hepsi "yeni metin" sayılıp
        // operatör "Sms Onayı"na ikinci kez bastığında vatandaşa ücretli ikinci SMS giderdi (#3214).
        var claimed = await _dbContext.SocialMessages
            .Where(entity => entity.SocialMessageId == message.SocialMessageId
                && entity.TenantId == tenantId
                && entity.ResponseContent != outboundContent
                && entity.ResponseContent != content)
            .ExecuteUpdateAsync(
                setters => setters
                    .SetProperty(entity => entity.ResponseContent, outboundContent)
                    .SetProperty(entity => entity.RespondedAtUtc, utcNow),
                cancellationToken);

        if (claimed == 0)
        {
            _logger.LogInformation(
                "Skipping duplicate citizen status SMS for SocialMessage {SocialMessageId}",
                message.SocialMessageId);
            return false;
        }

        var result = await _smsGateway.SendAsync(
            tenantId,
            recipientPhone,
            outboundContent,
            await BuildCitizenSmsContextAsync(tenantId, message, cancellationToken),
            cancellationToken);
        if (!result.Success)
        {
            // Hak geri verilir ki operatör/işleyiş tekrar deneyebilsin.
            await _dbContext.SocialMessages
                .Where(entity => entity.SocialMessageId == message.SocialMessageId && entity.TenantId == tenantId)
                .ExecuteUpdateAsync(
                    setters => setters
                        .SetProperty(entity => entity.ResponseContent, previousResponseContent)
                        .SetProperty(entity => entity.RespondedAtUtc, previousRespondedAtUtc),
                    cancellationToken);

            // Gönderim hatası iş akışını durdurmaz; talep/görev akışı SMS'e bağlı değil.
            _logger.LogWarning(
                "SMS citizen status notification failed for SocialMessage {SocialMessageId}: {Message}",
                message.SocialMessageId,
                result.Message);
            return false;
        }

        message.ResponseContent = outboundContent;
        message.RespondedAtUtc = utcNow;
        if (message.Status is SocialMessageStatus.New or SocialMessageStatus.Routed)
        {
            message.Status = SocialMessageStatus.Responded;
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        _logger.LogInformation(
            "SMS citizen status notification sent for SocialMessage {SocialMessageId} via {Provider} ({Code})",
            message.SocialMessageId,
            smsSettings.Provider,
            result.ProviderCode);
        return true;
    }

    private async Task<SmsSendContext> BuildCitizenSmsContextAsync(
        Guid tenantId,
        SocialMessage message,
        CancellationToken cancellationToken)
    {
        string? requestNumber = null;
        if (message.JobId is Guid jobId)
        {
            var job = await _dbContext.Jobs
                .AsNoTracking()
                .Where(entity => entity.TenantId == tenantId && entity.JobId == jobId)
                .Select(entity => new
                {
                    entity.RequestType,
                    entity.SourceType,
                    entity.JobNumber,
                    entity.JobNumberYear,
                    entity.CreatedAtUtc,
                })
                .FirstOrDefaultAsync(cancellationToken);

            if (job is not null)
            {
                requestNumber = JobRequestNumberFormatter.Format(
                    job.RequestType,
                    job.SourceType,
                    job.JobNumber,
                    job.JobNumberYear,
                    message.CitizenRequestNumber,
                    message.CitizenRequestNumberYear,
                    job.CreatedAtUtc);
            }
        }

        return new SmsSendContext(
            SmsOutboundKind.CitizenStatus,
            JobId: message.JobId,
            SocialMessageId: message.SocialMessageId,
            RequestNumber: requestNumber);
    }

}
