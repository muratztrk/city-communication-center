namespace CityCommunicationCenter.Shared.Contracts;

public sealed record CreateRoutineTaskRequest(
    string Title,
    string Description,
    string Priority,
    DateTimeOffset? DueDateUtc,
    string? Notes,
    string? Neighborhood = null,
    string? Street = null,
    string? StreetNo = null,
    string? OpenAddress = null,
    double? Latitude = null,
    double? Longitude = null);

public sealed record UpdateRoutineTaskRequest(
    string Title,
    string Description,
    string Priority,
    DateTimeOffset? DueDateUtc,
    string? Notes,
    string? Neighborhood = null,
    string? Street = null,
    string? StreetNo = null,
    string? OpenAddress = null,
    double? Latitude = null,
    double? Longitude = null);

public sealed record CreateTaskRequest(
    Guid JobId,
    string Title,
    string Description,
    string Priority,
    DateTimeOffset? StartDateUtc,
    DateTimeOffset? DueDateUtc,
    decimal? EstimatedHours,
    string? Notes,
    Guid? AssignedDepartmentId,
    Guid? AssignedUserId);

public sealed record AssignTaskRequest(
    Guid? DepartmentId,
    Guid? UserId);

public sealed record CompleteTaskRequest(string? ResultNote, decimal? ActualHours);

public sealed record RequestTaskRevisionRequest(string Reason, DateTimeOffset? ProposedDueDateUtc, Guid? TargetManagerUserId);

public sealed record CancelTaskRequest(string Reason);

public sealed record ChangeTaskStatusRequest(string NewStatus, string Reason);

public sealed record ApprovalActionRequest(string? Comment);

public sealed record UpdateTaskProgressRequest(int? CompletionPercentage, decimal? ActualHours, string? Notes);

public sealed record UpdateTaskDueDateRequest(DateTimeOffset? DueDateUtc);

public sealed record UpdateTaskCompletionNoteRequest(string Note);

public sealed record TaskSummaryResponse(
    Guid TaskId,
    Guid TenantId,
    Guid JobId,
    string? JobTitle,
    string? JobRequestType,
    string? JobSourceType,
    int? JobNumber,
    int? JobNumberYear,
    string Title,
    string Priority,
    string CurrentStatus,
    Guid? AssignedDepartmentId,
    string? AssignedDepartmentName,
    Guid? AssignedUserId,
    string? AssignedUserDisplayName,
    DateTimeOffset? DueDateUtc,
    int? CompletionPercentage,
    decimal? EstimatedHours,
    decimal? ActualHours,
    string? CreatedByDisplayName,
    DateTimeOffset CreatedAtUtc,
    string? OwnerDisplayName,
    int? TaskNumber,
    int? TaskNumberYear,
    string? OwnerDepartmentName,
    DateTimeOffset? CompletedAtUtc,
    DateTimeOffset? UpdatedAtUtc,
    string? CreatedByRoleCode = null,
    Guid? OwnerUserId = null,
    // Görevin mevcut atanan kullanıcıya atandığı tarih (Görevlerim "Yeni" rozeti, card 589).
    DateTimeOffset? AssignedAtUtc = null,
    // Bağlı olduğu talebin (job) oluşturulma tarihi. Birim içi talepler onaylanınca görevler
    // o anda oluşturulduğu için "Talep Tarihi" görevin değil talebin tarihini göstermeli (card 629).
    DateTimeOffset? JobCreatedAtUtc = null,
    // Görev için yöneticide bekleyen bir ek süre (revizyon) talebi var mı — gridview "(Ek süre talebi)"
    // işareti için. Status artık RevisionRequested'a çekilmediğinden onay üzerinden bakılır (card 628).
    bool HasPendingExtraTimeRequest = false,
    // Sonuçlanmış en güncel ek süre talebinin kararı; gridview Son Tarih altında gösterilir (card 772).
    string? LastExtraTimeRequestDecision = null,
    // Görevi atayan yöneticinin adı — talep detayı "Görev Detayları"nda "Atanmış (Yönetici)" için (card #709).
    string? AssigningManagerDisplayName = null,
    // Talep detayı görev kartında açıklama + ekler (card #853).
    string? Description = null,
    IReadOnlyCollection<AttachmentResponse>? Attachments = null,
    // Yönlendirilmiş dış birim talebinin hedef departman notu (Talebin Yönlenme Sebebi).
    string? ForwardReason = null,
    // Görevin kendi tamamlama/durum değişikliği notu — talep detayı "Görev Detayları"nda
    // "Görev Tamamlama Notu" kartı için (card #1402).
    string? Notes = null,
    // İptal/red nedeni — talep detayı "Görev İptal Notu" kartı için (card #1530).
    string? RevisionReason = null,
    // "Durum Değiştir" ile yapılan durum değişikliklerinin geçmişi — talep detayı "Görev
    // Bilgileri" kartında Görevlerim ile aynı gösterim için (card #1541).
    IReadOnlyCollection<TaskStatusChangeHistoryResponse>? StatusChangeHistory = null,
    DateTimeOffset? JobTargetApprovedAtUtc = null,
    string? Neighborhood = null,
    string? Street = null,
    string? StreetNo = null,
    int? CitizenRequestNumber = null,
    int? CitizenRequestNumberYear = null);

public sealed record ApprovalStepResponse(
    Guid ApprovalId,
    string SubjectType,
    Guid SubjectId,
    Guid ApproverUserId,
    int StepOrder,
    string Decision,
    DateTimeOffset? DecisionDateUtc,
    string? Comment);

public sealed record AssignmentHistoryResponse(
    Guid AssignmentId,
    Guid? FromDepartmentId,
    Guid? ToDepartmentId,
    Guid? FromUserId,
    Guid? ToUserId,
    string ActionType,
    DateTimeOffset ActionDateUtc);

// "Durum Değiştir" işlemiyle yapılan durum değişikliklerinin geçmişi (card #2).
public sealed record TaskStatusChangeHistoryResponse(
    string? FromStatus,
    string ToStatus,
    string? Reason,
    string? ActorDisplayName,
    DateTimeOffset ChangedAtUtc);

public sealed record TaskDetailResponse(
    Guid TaskId,
    Guid TenantId,
    Guid JobId,
    string? JobTitle,
    string? JobRequestType,
    string? JobSourceType,
    string Title,
    string Description,
    string Priority,
    string CurrentStatus,
    Guid? AssignedDepartmentId,
    Guid? AssignedUserId,
    DateTimeOffset? StartDateUtc,
    DateTimeOffset? DueDateUtc,
    DateTimeOffset? CompletedAtUtc,
    int? CompletionPercentage,
    decimal? EstimatedHours,
    decimal? ActualHours,
    string? Notes,
    string? RevisionReason,
    string? CreatedByDisplayName,
    DateTimeOffset CreatedAtUtc,
    // İptal/terminal Süreç tarihi — liste özetindeki UpdatedAtUtc ile aynı kaynak (card #1795).
    DateTimeOffset? UpdatedAtUtc,
    IReadOnlyCollection<ApprovalStepResponse> Approvals,
    IReadOnlyCollection<AssignmentHistoryResponse> AssignmentHistory,
    string? OwnerDisplayName,
    IReadOnlyCollection<AttachmentResponse> Attachments,
    string? AssigningManagerDisplayName,
    string? AssignedDepartmentName,
    string? AssignedUserDisplayName,
    int? TaskNumber,
    int? TaskNumberYear,
    // Bildirimden açılan görev detay popup'ında da gridview ile aynı ek süre işaretleri gösterilir.
    bool HasPendingExtraTimeRequest = false,
    string? LastExtraTimeRequestDecision = null,
    // Bekleyen ek süre talebini açan kullanıcı — görev detayında "(Ek süre talebi Ad)" (card #3892).
    string? PendingExtraTimeRequesterDisplayName = null,
    // Son onaylanan ek süre talebinde onaylayan — Son Tarih başlığı yanında "(Ad)" (card #3892).
    string? LastExtraTimeApproverDisplayName = null,
    // Durumu belirleyen son işlemi yapan kullanıcı (iptal eden / tamamlayan) — denetim kaydından (card 642).
    string? StatusActorDisplayName = null,
    // "Durum Değiştir" ile yapılan durum değişikliklerinin geçmişi (card #2).
    IReadOnlyCollection<TaskStatusChangeHistoryResponse>? StatusChangeHistory = null,
    // VT mesaj onayı — görev detay popup'ta parent job yüklenmeden de kullanılır (#3515).
    string? CitizenMessageApproverDisplayName = null,
    string? CitizenApprovalReleasedNote = null,
    string? CitizenOutboundMessage = null,
    string? CitizenOutboundEditorDisplayName = null,
    string? CitizenOutboundRelayerDisplayName = null,
    string? JobCancelReason = null,
    // Son Tarih düzenleyenleri — talep detayı ile aynı liste (bu görev + bağlı talep, #3890 r3).
    IReadOnlyCollection<JobDueDateChangeResponse>? DueDateChanges = null,
    string? CitizenUpdatedCompletionNote = null,
    string? CitizenCompletionNoteEditorDisplayName = null,
    string? CitizenOriginalCompletionNote = null);
