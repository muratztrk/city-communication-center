namespace CityCommunicationCenter.Shared.Contracts;

public sealed record CreateJobRequest(
    string Title,
    string Description,
    Guid OwnerDepartmentId,
    IReadOnlyCollection<Guid>? OwnerUserIds,
    string Priority,
    string? RequestType,
    bool IsProject,
    string? CitizenName,
    string? CitizenPhone,
    DateTimeOffset? StartDateUtc,
    DateTimeOffset? DueDateUtc,
    IReadOnlyCollection<Guid>? TargetDepartmentIds,
    string? SourceType,
    Guid? SourceRefId,
    double? Latitude,
    double? Longitude,
    string? Neighborhood = null,
    string? Street = null,
    string? StreetNo = null,
    string? OpenAddress = null,
    string? LocationMapsUrl = null);

public sealed record UpdateJobRequest(
    string Title,
    string Description,
    string Priority,
    DateTimeOffset? StartDateUtc,
    DateTimeOffset? DueDateUtc,
    double? Latitude,
    double? Longitude,
    bool? IsProject = null,
    string? Neighborhood = null,
    string? Street = null,
    string? StreetNo = null,
    string? OpenAddress = null,
    IReadOnlyCollection<Guid>? TargetDepartmentIds = null,
    string? CitizenName = null,
    string? CitizenPhone = null,
    string? LocationMapsUrl = null);

public sealed record CancelJobRequest(string Reason);

public sealed record JobApprovalDecisionRequest(string? Comment, bool? ConfirmedIsProject = null);

public sealed record RejectJobRequest(string Reason);

public sealed record AddCoordinatingDepartmentsRequest(IReadOnlyCollection<Guid> DepartmentIds);

public sealed record ForwardJobTargetRequest(Guid TargetDepartmentId, string Note);

public sealed record ForwardReturnedCitizenRequestRequest(Guid TargetDepartmentId, string Note);

public sealed record ReturnCitizenRequestToOperatorRequest(Guid DepartmentId, string Reason);

public sealed record SetJobManagerNoteRequest(string? Note);

public sealed record JobDepartmentResponse(
    Guid JobDepartmentId,
    Guid DepartmentId,
    string? DepartmentName,
    string Role,
    string ApprovalStatus,
    Guid? RequestedByUserId,
    Guid? ApprovedByUserId,
    string? ApprovedByDisplayName,
    DateTimeOffset? RequestedAtUtc,
    DateTimeOffset? DecidedAtUtc,
    string? RejectReason,
    string? Notes);

public sealed record JobSummaryResponse(
    Guid JobId,
    Guid TenantId,
    string Title,
    string Status,
    string Priority,
    string RequestType,
    bool IsProject,
    bool IsProjectCreatorRequested,
    bool IsProjectOwnerConfirmed,
    string? CitizenName,
    string? CitizenPhone,
    Guid OwnerDepartmentId,
    string? OwnerDepartmentName,
    DateTimeOffset? StartDateUtc,
    DateTimeOffset? DueDateUtc,
    DateTimeOffset? CompletedAtUtc,
    int? CompletionPercentage,
    bool IsCoordinated,
    string SourceType,
    int TaskCount,
    IReadOnlyCollection<JobDepartmentResponse> Departments,
    DateTimeOffset CreatedAtUtc,
    int? JobNumber,
    int? JobNumberYear,
    string? CreatedByDisplayName,
    DateTimeOffset? UpdatedAtUtc,
    string? AssignedUserDisplayName = null,
    string? CreatedByRoleCode = null,
    // Vatandaş talebi (citizen) için linkli sosyal mesajın VT numarası — gridlerde VT- gösterimi (card #1077).
    int? CitizenRequestNumber = null,
    int? CitizenRequestNumberYear = null,
    // Talebin görevlerinde yöneticide bekleyen ek süre talebi var mı — talep gridlerinde
    // görev gridindeki ile aynı "(Ek süre talebi)" işareti için (cards #1385/#1388).
    bool HasPendingExtraTimeRequest = false,
    // Talebin görevlerindeki sonuçlanmış en güncel ek süre kararı (Approved/Rejected).
    string? LastExtraTimeRequestDecision = null,
    DateTimeOffset? ReturnedToOperatorAtUtc = null,
    string? ReturnedToOperatorReason = null,
    Guid? ReturnedToOperatorByUserId = null,
    Guid? ReturnedToOperatorFromDepartmentId = null,
    string? ReturnedFromDepartmentName = null,
    string? ReturnedByDisplayName = null,
    DateTimeOffset? CitizenTerminalMessageReleasedAtUtc = null,
    /// <summary>Son JobCancelled audit aktörünün rolü — operatör iptalinde VT grid etiketi gizlenir (#3760).</summary>
    string? CancelledByRoleCode = null,
    bool HadOverdueDueDate = false,
    /// <summary>Son CitizenRequestReturnedToOperator audit zamanı — yönlendirme sonrası ReturnedToOperatorAtUtc temizlense de korunur.</summary>
    DateTimeOffset? LastReturnedToOperatorAtUtc = null,
    /// <summary>Plana Alındı damgası. Onay veya personel atamasından sonra ekranda kalkar (#4218).</summary>
    DateTimeOffset? PlannedAtUtc = null,
    string? Neighborhood = null,
    string? Street = null,
    string? StreetNo = null,
    /// <summary>e-Devlet talebini işe alan vatandaş talep operatörünün birimi.</summary>
    string? CreatedByDepartmentName = null,
    /// <summary>Operatöre iade edilen talep daha önce birimler arası yönlendirildi mi (hedef kaydı iadede silinir).</summary>
    bool HasInterDepartmentForward = false);

public sealed record JobManagerNoteResponse(
    Guid NoteId,
    Guid AuthorUserId,
    string? AuthorDisplayName,
    string Text,
    DateTimeOffset CreatedAtUtc,
    DateTimeOffset? UpdatedAtUtc);

public sealed record JobDueDateChangeResponse(
    string? ActorDisplayName,
    DateTimeOffset ChangedAtUtc,
    DateTimeOffset? DueDateUtc = null);

public sealed record JobDetailResponse(
    Guid JobId,
    Guid TenantId,
    string Title,
    string Description,
    string Status,
    string Priority,
    string RequestType,
    bool IsProject,
    bool IsProjectCreatorRequested,
    bool IsProjectOwnerConfirmed,
    string? CitizenName,
    string? CitizenPhone,
    Guid OwnerDepartmentId,
    string? OwnerDepartmentName,
    DateTimeOffset? StartDateUtc,
    DateTimeOffset? DueDateUtc,
    DateTimeOffset? CompletedAtUtc,
    int? CompletionPercentage,
    bool IsCoordinated,
    string SourceType,
    Guid? SourceRefId,
    string? CancelReason,
    double? Latitude,
    double? Longitude,
    string? Neighborhood,
    string? Street,
    string? StreetNo,
    string? OpenAddress,
    string? CreatedByDisplayName,
    DateTimeOffset CreatedAtUtc,
    int? JobNumber,
    int? JobNumberYear,
    string? ManagerNote,
    IReadOnlyCollection<JobDepartmentResponse> Departments,
    IReadOnlyCollection<TaskSummaryResponse> Tasks,
    IReadOnlyCollection<ApprovalStepResponse> Approvals,
    IReadOnlyCollection<AttachmentResponse> Attachments,
    // Durumu belirleyen kullanıcı: iptal eden / tamamlayan görevi yapan / onay bekleyen yönetici (card 643).
    string? StatusActorDisplayName = null,
    // Tamamlanan talebin görevindeki tamamlama notu (card 643).
    string? CompletionNote = null,
    // Talebin son güncellenme zamanı — "Talep Detayları"nda iptal tarihi olarak kullanılır (card #715).
    DateTimeOffset? UpdatedAtUtc = null,
    string? CreatedByRoleCode = null,
    // Detay/yazdır VT- numarası (liste özetindeki ile aynı kaynak, #r467).
    int? CitizenRequestNumber = null,
    int? CitizenRequestNumberYear = null,
  /// <summary>Vatandaşa iletilen/gönderilecek terminal mesaj (#2528). Sms Onayı'nda
    /// operatörün değiştirdiği not; WhatsApp'ta konuşma kaydındaki trailing not.</summary>
    string? CitizenOutboundMessage = null,
    /// <summary>Yöneticinin Mesajı Onayla anındaki not — Tamamlama Notu (#2528). Operatör
    /// Sms Onayı task.Notes'u ezse bile bu alan değişmez.</summary>
    string? CitizenApprovalReleasedNote = null,
    string? LocationMapsUrl = null,
    /// <summary>VT kaynak kanalı (WhatsApp/Phone vb.) — Yazışmaya Git görünürlüğü için.</summary>
    string? SourceChannel = null,
    /// <summary>sourceRefId yoksa job'a bağlı sosyal mesaj kimliği.</summary>
    Guid? SourceSocialMessageId = null,
    /// <summary>Vatandaşa gönderilecek mesaj onayı — Mesajı Onayla yapan kullanıcı (#3487/#3488).</summary>
    string? CitizenMessageApproverDisplayName = null,
    /// <summary>Vatandaşa giden mesajı düzenleyen operatör (#3655/#3656).</summary>
    string? CitizenOutboundEditorDisplayName = null,
    /// <summary>Mesaj düzenlenmeden olduğu gibi iletildiyse gönderen operatör.</summary>
    string? CitizenOutboundRelayerDisplayName = null,
    /// <summary>VT kaynak sosyal mesajındaki Talep Etiketi değerleri.</summary>
    IReadOnlyCollection<string>? RequestTags = null,
    DateTimeOffset? ReturnedToOperatorAtUtc = null,
    string? ReturnedToOperatorReason = null,
    Guid? ReturnedToOperatorFromDepartmentId = null,
    string? ReturnedFromDepartmentName = null,
    string? ReturnedByDisplayName = null,
    bool HadOverdueDueDate = false,
    IReadOnlyCollection<JobDueDateChangeResponse>? DueDateChanges = null,
    string? CitizenUpdatedCompletionNote = null,
    string? CitizenCompletionNoteEditorDisplayName = null,
    string? CitizenOriginalCompletionNote = null,
    string? CitizenTaskAttachmentEditorDisplayName = null,
    IReadOnlyCollection<JobManagerNoteResponse>? ManagerNotes = null,
    /// <summary>Birim dışı talebin kaç kez yönlendirildiği (JobTargetForwarded denetim kaydı sayısı, #6abf9c54).</summary>
    int ForwardCount = 0,
    /// <summary>Son yönlendirmeyi yapan (talebin önceki hedef) birim adı.</summary>
    string? ForwardedFromDepartmentName = null,
    DateTimeOffset? PlannedAtUtc = null,
    DateTimeOffset? PlanRecordedAtUtc = null,
    string? PlannedByDisplayName = null,
    string? CitizenEmail = null,
    string? CitizenHomePhone = null,
    string? CitizenWorkPhone = null,
    string? CitizenFax = null,
    /// <summary>Son birimler arası yönlendirmeyi yapan kişi.</summary>
    string? ForwardedByDisplayName = null,
    /// <summary>Son birimler arası yönlendirmenin zamanı.</summary>
    DateTimeOffset? ForwardedAtUtc = null,
    /// <summary>Son yönlendirmenin sebebi; operatöre iade hedef kaydı silse de denetim kaydından gelir.</summary>
    string? ForwardReason = null,
    /// <summary>e-Devlet İletişim Adresi (BasvuranAcikAdres). Olay yeri Adres Tarifi değildir.</summary>
    string? CitizenContactAddress = null);
