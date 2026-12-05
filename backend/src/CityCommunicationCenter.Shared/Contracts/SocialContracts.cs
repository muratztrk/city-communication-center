namespace CityCommunicationCenter.Shared.Contracts;

public sealed record CategorizeSocialMessageRequest(
    string Category,
    IReadOnlyCollection<string> Tags);

public sealed record RouteSocialMessageRequest(
    Guid? DepartmentId,
    Guid? UserId);

public sealed record ConvertSocialMessageToJobRequest(
    string Title,
    string Description,
    Guid OwnerDepartmentId,
    string Priority,
    DateTimeOffset? DueDateUtc,
    // Vatandaş talebi "Birim Dışı Talep Oluştur" formundan oluşturulduğunda kullanılan ek alanlar (card 443).
    string? RequestType = null,
    IReadOnlyList<Guid>? TargetDepartmentIds = null,
    bool IsProject = false,
    DateTimeOffset? StartDateUtc = null,
    string? Neighborhood = null,
    string? Street = null,
    string? StreetNo = null,
    string? OpenAddress = null,
    string? CitizenName = null,
    string? CitizenPhone = null,
    double? Latitude = null,
    double? Longitude = null,
    string? LocationMapsUrl = null);

public sealed record CreateSocialMessageRequest(
    string Channel,
    string CitizenHandle,
    string Content,
    string? Category,
    double? Latitude,
    double? Longitude,
    Guid? CitizenConversationId = null);

public sealed record UpdateSocialMessageRequest(
    string Channel,
    string CitizenHandle,
    string Content,
    string? Category,
    double? Latitude,
    double? Longitude);

public sealed record SocialWebhookRequest(
    string ExternalMessageId,
    string CitizenHandle,
    string Content,
    string Channel,
    DateTimeOffset? ReceivedAtUtc,
    double? Latitude,
    double? Longitude);

public sealed record SocialMessageSummaryResponse(
    Guid SocialMessageId,
    string Channel,
    string CitizenHandle,
    string? CitizenName,
    string? CitizenPhone,
    string? Content,
    string? Category,
    string Status,
    Guid? AssignedDepartmentId,
    string? AssignedDepartmentName,
    Guid? JobId,
    int? CitizenRequestNumber,
    int? CitizenRequestNumberYear,
    DateTimeOffset ReceivedAtUtc,
    DateTimeOffset? UpdatedAtUtc,
    DateTimeOffset? DueDateUtc,
    double? Latitude,
    double? Longitude);

public sealed record SocialMessageDetailResponse(
    Guid SocialMessageId,
    Guid TenantId,
    string Channel,
    string ExternalMessageId,
    string CitizenHandle,
    string Content,
    string? Category,
    string Status,
    Guid? AssignedDepartmentId,
    string? AssignedDepartmentName,
    Guid? JobId,
    int? CitizenRequestNumber,
    int? CitizenRequestNumberYear,
    DateTimeOffset ReceivedAtUtc,
    DateTimeOffset? UpdatedAtUtc,
    double? Latitude,
    double? Longitude,
    IReadOnlyCollection<string> Tags,
    Guid? CitizenConversationId = null,
    string? CitizenConversationPhone = null);

public sealed record SocialChannelStatusResponse(
    bool Configured,
    bool HasPrimaryCredential,
    bool HasSecondaryCredential);

public sealed record SocialSettingsStatusResponse(
    SocialChannelStatusResponse X,
    SocialChannelStatusResponse Facebook,
    SocialChannelStatusResponse Instagram,
    SocialChannelStatusResponse WhatsApp,
    SocialChannelStatusResponse EDevlet,
    SocialChannelStatusResponse Email,
    WhatsAppPublicSettingsResponse? WhatsAppPublic = null);

public sealed record WhatsAppPublicSettingsResponse(
    string? BusinessAccountId,
    string? PhoneNumberId,
    string? WebhookVerifyToken);

public sealed record XSettingsRequest(
    string? ApiKey,
    string? ApiSecret,
    string? AccessToken,
    string? AccessTokenSecret,
    string? BearerToken);

public sealed record FacebookSettingsRequest(
    string? AppId,
    string? AppSecret,
    string? PageAccessToken,
    string? PageId,
    string? WebhookVerifyToken);

public sealed record InstagramSettingsRequest(
    string? AccountId,
    string? AccessToken,
    string? LinkedPageId);

public sealed record WhatsAppSettingsRequest(
    string? BusinessAccountId,
    string? PhoneNumberId,
    string? AccessToken,
    string? AppSecret,
    string? WebhookVerifyToken);

public sealed record EDevletSettingsRequest(
    string? ClientId,
    string? ClientSecret,
    string? RedirectUri,
    string? AuthorizationEndpoint,
    string? TokenEndpoint,
    string? Scope,
    string? BelediyeKodu,
    string? SoapKullaniciAdi,
    string? SoapSifre,
    string? IlceAdi,
    string? BilgilendirmeMetni,
    string? TalepOneriAyarlari = null,
    string? BilgilendirmeTurleri = null);

public sealed record EmailSettingsRequest(
    string? ImapHost,
    string? ImapPort,
    string? ImapUser,
    string? ImapPassword,
    string? Folder,
    string? SmtpHost,
    string? SmtpPort,
    string? SmtpUser,
    string? SmtpPassword);

public sealed record SocialConversationEntryDto(
    Guid EntryId,
    string Direction,
    string Content,
    string? MediaId,
    string? MediaMimeType,
    DateTimeOffset SentAt,
    string? SenderLabel,
    string? DeliveryStatus,
    string? DeliveryError,
    DateTimeOffset? DeliveryStatusUpdatedAtUtc = null,
    DateTimeOffset? EditedAtUtc = null,
    string? EditedByDisplayName = null,
    string? RelayedByDisplayName = null,
    string? RelatedJobTerminalStatus = null,
    string? RelatedJobTerminalNote = null,
    Guid? SocialMessageId = null,
    /// <summary>Vatandaşa Gönderilecek Mesaj Onayı serbest bırakan yönetici (card #2092).</summary>
    string? RelatedJobMessageApproverDisplayName = null,
    /// <summary>WhatsApp konum mesajı koordinatları (card #6a6b9fac).</summary>
    double? Latitude = null,
    double? Longitude = null,
    /// <summary>Zaman ayarlı şablon otomatik yanıtı (card #2545).</summary>
    bool IsAutomaticMessage = false);

public sealed record BlockConversationRequest(string? Reason);

public sealed record SocialReplyRequest(
    string Content,
    bool SendImmediately = false,
    Guid? WhatsAppTemplateId = null,
    string? WhatsAppTemplateName = null,
    string? WhatsAppTemplateLanguage = null);

public sealed record SocialInternalConversationMessageRequest(Guid DepartmentId, string Content);

public sealed record CitizenConversationSummaryDto(
    Guid CitizenConversationId,
    string CitizenPhone,
    string? CitizenName,
    DateTimeOffset LastMessageAt,
    int UnreadCount,
    bool IsBlocked,
    string? LastMessagePreview,
    int OpenTicketCount,
    string? LastMessageDirection,
    int? LatestCitizenRequestNumber,
    int? LatestCitizenRequestNumberYear,
    string? LatestTicketPriority,
    string? LatestTicketStatus,
    string? AssigneeDisplayName,
    bool IsRelevantToCurrentUser = false,
    int IntakeCount = 0,
    int InProgressCount = 0,
    int CompletedCount = 0,
    int CancelledCount = 0,
    string? Label = null,
    string? Neighborhood = null,
    string? Street = null,
    string? StreetNo = null,
    string? OpenAddress = null,
    // "BEKLEMEDE" durumundaki (gönderilmemiş) giden mesaj bildirim baloncuğunda görünsün (card #1472).
    bool HasPendingOutboundMessage = false,
    // Standart kullanıcı için bildirim çanından doğrudan "Yazışmaya Git" modalını açabilmek amacıyla (card #1477).
    Guid? LatestSocialMessageId = null,
    // Son mesaj vatandaş değil personel tarafından yazıldıysa (kurum içi ileti veya henüz
    // gönderilmemiş yanıt), bildirim çanında vatandaş yerine gönderenin birimi/adı gösterilir (card #1497/#1500).
    string? LastStaffSenderDepartment = null,
    string? LastStaffSenderDisplayName = null,
    // Vatandaş Bilgi Listesi gridinde isim yanında kanal ikonu (card #1836).
    string? SourceChannel = null,
    // Operatör "Yanıt Verildi İşaretle" — yeni inbound gelene kadar Yanıt bekliyor sayılmaz (#6a6bab12).
    DateTimeOffset? WaitingReplyClearedAtUtc = null,
    // Son mesaj sistem otomatik giden (durum şablonu / zamanlı WA yanıtı) — FAB bildirim sayacından düşülür (#2562).
    bool LastMessageIsAutomaticOutbound = false,
    // Beklemede giden (personel yanıtı + Tamamlandı/İptal otomatik şablon) — /whatsapp Mesaj Onayı Bekleyen (#3330).
    bool HasPendingMessageApproval = false,
    /// <summary>İletilmemiş onay bekleyen giden mesajın kuyruk zamanı — liste saati (#3750).</summary>
    DateTimeOffset? PendingMessageApprovalAtUtc = null,
    /// <summary>Operatör "Mesaj Onayı/Cevabı Verildi Yap" zaman damgası — iletilmemiş mesajın SentAt'ından sonra ise listeden düşer.</summary>
    DateTimeOffset? PendingApprovalClearedAtUtc = null,
    // Engellenenler listesi: engelleyen adı + zaman (#3560).
    string? BlockedByDisplayName = null,
    DateTimeOffset? BlockedAtUtc = null,
    string? BlockedReason = null,
    /// <summary>Konuşmada görünen son balonun saati (gelen veya giden; gizli terminal onay balonu hariç) — liste sırası ve saati.</summary>
    DateTimeOffset? LastVisibleMessageAt = null,
    string? LastMessageDeliveryStatus = null,
    Guid? OperatorLockedByUserId = null,
    string? OperatorLockedByDisplayName = null,
    string? WhatsAppProfileName = null,
    string? WhatsAppUsername = null,
    string? WhatsAppUserId = null);

public sealed record CitizenConversationDetailDto(
    Guid CitizenConversationId,
    string CitizenPhone,
    string? CitizenName,
    string? Label,
    string? Neighborhood,
    string? Street,
    string? StreetNo,
    string? OpenAddress,
    DateTimeOffset LastMessageAt,
    int UnreadCount,
    bool IsBlocked,
    int IntakeCount,
    int InProgressCount,
    int CompletedCount,
    int CancelledCount,
    /// <summary>When the last inbound message arrived — used for 24h window check.</summary>
    DateTimeOffset? LastInboundAt,
    IReadOnlyList<CitizenConversationTimelineEntryDto> Timeline,
    IReadOnlyList<CitizenConversationTicketDto> Tickets,
    int PendingDepartmentReviewCount = 0,
    IReadOnlyList<Guid>? PendingDepartmentReviewDepartmentIds = null,
    Guid? OperatorLockedByUserId = null,
    string? OperatorLockedByDisplayName = null,
    string? WhatsAppProfileName = null,
    string? WhatsAppUsername = null,
    string? WhatsAppUserId = null);

public sealed record UpdateCitizenConversationProfileRequest(
    string? CitizenName,
    string? CitizenPhone,
    string? Label,
    string? Neighborhood,
    string? Street,
    string? StreetNo,
    string? OpenAddress,
    bool AllowClear = false);

public sealed record RequestTagResponse(Guid TagId, string Name);

public sealed record RequestTagRequest(string Name);

public sealed record CitizenConversationTimelineEntryDto(
    Guid EntryId,
    string Direction,
    string Content,
    string? MediaId,
    string? MediaMimeType,
    DateTimeOffset SentAt,
    Guid SocialMessageId,
    string? SenderLabel,
    string? DeliveryStatus,
    string? DeliveryError,
    DateTimeOffset? DeliveryStatusUpdatedAtUtc = null,
    DateTimeOffset? EditedAtUtc = null,
    string? EditedByDisplayName = null,
    string? RelayedByDisplayName = null,
    string? RelatedJobTerminalStatus = null,
    string? RelatedJobTerminalNote = null,
    /// <summary>Vatandaşa Gönderilecek Mesaj Onayı serbest bırakan yönetici (card #2092).</summary>
    string? RelatedJobMessageApproverDisplayName = null,
    /// <summary>WhatsApp konum mesajı koordinatları (card #6a6b9fac).</summary>
    double? Latitude = null,
    double? Longitude = null,
    /// <summary>Zaman ayarlı şablon otomatik yanıtı (card #2545).</summary>
    bool IsAutomaticMessage = false);

public sealed record CitizenConversationDepartmentReviewDto(
    Guid ReviewId,
    Guid CitizenConversationId,
    Guid DepartmentId,
    string DepartmentName,
    Guid JobId,
    Guid SocialMessageId,
    Guid RequestedByUserId,
    string? RequestedByDisplayName,
    DateTimeOffset RequestedAtUtc,
    string? CitizenPhone,
    string? CitizenName,
    string? RequestedByDepartmentName = null,
    bool DismissOnly = false);

public sealed record SendCitizenConversationForDepartmentReviewRequest(Guid DepartmentId);

public sealed record CitizenConversationTicketDto(
    Guid SocialMessageId,
    string Status,
    DateTimeOffset ReceivedAtUtc,
    Guid? JobId,
    string? Category,
    int? CitizenRequestNumber,
    int? CitizenRequestNumberYear,
    string? Priority,
    string? JobStatus,
    int? JobNumber,
    int? JobNumberYear,
    Guid? DepartmentId,
    string? DepartmentName,
    string? AssigneeDisplayName = null,
    string? Channel = null,
    string? Title = null,
    DateTimeOffset? DueDateUtc = null,
    DateTimeOffset? CompletedAtUtc = null,
    DateTimeOffset? UpdatedAtUtc = null,
    int? OpenTaskCount = null,
    /// <summary>Hedef birim yöneticisinin onay anı — Yapılmakta Durum alt tarihi (#6abf7558).</summary>
    DateTimeOffset? TargetApprovedAtUtc = null,
    DateTimeOffset? PlannedAtUtc = null);

public sealed record WhatsAppMessageTemplateDto(
    Guid TemplateId,
    string Name,
    string Content,
    bool IsActive,
    string Channel,
    bool IsGeneral,
    bool AutoReply,
    int ReplyDelaySecs,
    bool HasKeyword,
    string QueryType,
    IReadOnlyList<string> Keywords,
    bool TimedReplyEnabled,
    string? TimedReplyStartDate,
    string? TimedReplyEndDate,
    string? TimedReplyStartTime,
    string? TimedReplyEndTime,
    IReadOnlyList<string> ActiveDays,
    bool TimedReplyWeekendAllHours,
    string? MetaLanguageCode = null,
    string? MetaExternalId = null,
    string? MetaStatus = null);

public sealed record WhatsAppTemplatesSyncFromMetaResult(int Imported, int Updated, int Deactivated);

public sealed record WhatsAppMessageTemplateRequest(
    string Name,
    string Content,
    bool IsActive,
    string Channel,
    bool IsGeneral,
    bool AutoReply,
    int ReplyDelaySecs,
    bool HasKeyword,
    string QueryType,
    IReadOnlyList<string> Keywords,
    bool TimedReplyEnabled,
    string? TimedReplyStartDate,
    string? TimedReplyEndDate,
    string? TimedReplyStartTime,
    string? TimedReplyEndTime,
    IReadOnlyList<string> ActiveDays,
    bool TimedReplyWeekendAllHours);

public sealed record SocialSettingsSaveResponse(
    string Message,
    bool Configured);

public sealed record SocialConnectionTestResponse(
    string Channel,
    bool Connected,
    string Message);

public sealed record WhatsAppMessageApprovalLogItemResponse(
    Guid AuditLogId,
    string? CitizenName,
    string? CitizenPhone,
    DateTimeOffset EventTimeUtc,
    string Action,
    string? ActorDisplayName,
    Guid? SocialMessageId = null,
    string? DestinationName = null,
    string? ReviewerDisplayName = null,
    int? CitizenRequestNumber = null,
    int? CitizenRequestNumberYear = null,
    Guid? JobId = null,
    string? WhatsAppUsername = null,
    string? Neighborhood = null,
    string? Street = null,
    string? StreetNo = null);

public sealed record SocialConversationMediaMaintenanceRequest(
    IReadOnlyList<Guid> EntryIds);

public sealed record SocialConversationMediaRemoteProbeResponse(
    string RelativePath,
    bool Found,
    int? ByteLength);

public sealed record SocialConversationMediaStorageProbeItemResponse(
    Guid EntryId,
    Guid SocialMessageId,
    string MetaMediaId,
    string? MediaMimeType,
    string CitizenHandle,
    string? CitizenPhone,
    bool RemoteArchiveEnabled,
    bool LocalExists,
    string? LocalPath,
    IReadOnlyList<SocialConversationMediaRemoteProbeResponse> RemoteChecks);

public sealed record SocialConversationMediaRearchiveItemResponse(
    Guid EntryId,
    bool Success,
    bool SavedLocal,
    bool EnqueuedRemoteArchive,
    string Message);
