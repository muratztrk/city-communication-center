export interface DashboardSnapshot {
  openTaskCount: number;
  pendingApprovalCount: number;
  activeSocialMessageCount: number;
  rejectedOrCancelledRequestCount: number;
  unassignedItemCount: number;
  // Manager-specific metrics
  myPendingRequestCount: number;
  outgoingPendingCount: number;
  outgoingInProgressCount: number;
  myPendingTaskCount: number;
  myPendingTaskNavBadgeCount: number;
  deptPendingTaskCount: number;
  myTotalRequestCount: number;
  incomingTotalCount: number;
  outgoingTotalCount: number;
  deptTotalTaskCount: number;
}

export interface DashboardChartSlice {
  label: string;
  value: number;
  colorHint: string;
}

export interface DashboardChartResponse {
  titleKey: string;
  slices: DashboardChartSlice[];
}

export interface DashboardStatusChartsResponse {
  charts: DashboardChartResponse[];
}

export interface DashboardChartDrilldownRow {
  jobId: string;
  jobNumber: number | null;
  jobNumberYear: number | null;
  title: string;
  createdAtUtc: string;
  status: string;
  departmentName: string | null;
  neighborhood: string | null;
  terminalDateUtc: string | null;
  dueDateUtc: string | null;
  citizenRequestNumber: number | null;
  citizenRequestNumberYear: number | null;
  sourceChannel?: string | null;
  /** Birim pie drilldown: Talep No altı Öncelik (#2070). */
  priority?: string | null;
  /** Talep Etiketi pie: Birim yerine Vatandaş Adı / Telefon (#6a6c9fed). */
  citizenName?: string | null;
  citizenPhone?: string | null;
  ownerDepartmentName?: string | null;
  destinationDepartmentName?: string | null;
  /** Açık (terminal olmayan) görev sayısı — vatandaş İşleme Alındı / Yapılmakta (#2605). */
  openTaskCount?: number | null;
  plannedAtUtc?: string | null;
}

export interface DashboardChartDrilldownResponse {
  rows: DashboardChartDrilldownRow[];
  totalCount?: number;
}

export interface ReturnedCitizenRequestGridRow {
  jobId: string
  displayNumber: string
  citizenName: string
  citizenPhone: string
  title: string
  returnDateUtc: string | null
  destinationName: string
  forwardedDepartmentName: string
  forwardNote: string
  returnedReason: string
  forwarded: boolean
  channel?: string | null
  neighborhood?: string | null
  street?: string | null
  streetNo?: string | null
}

export interface WallboardGridRow {
  id: string
  title: string
  source: 'internal' | 'external' | 'citizen'
  priority: string | null
  dueDateUtc: string | null
  createdAtUtc: string | null
  jobNumber: string | null
  requestNo: string | null
  taskNumber: string | null
  requestLocation: string | null
  requestCreator: string | null
  sourceChannel: string | null
  taskOwner: string | null
  isReporterRequest: boolean
}

export interface CitizenDashboardMapPin {
  jobId: string;
  title: string;
  neighborhood?: string | null;
  street?: string | null;
  streetNo?: string | null;
  openAddress: string;
  latitude?: number | null;
  longitude?: number | null;
  citizenRequestNumber?: number | null;
  citizenRequestNumberYear?: number | null;
  displayStatus: 'processingReceived' | 'inProgress' | 'overdue' | 'completed' | 'cancelled' | string;
  createdAtUtc?: string;
  channel?: string | null;
  departmentName?: string | null;
  jobStatus?: string | null;
  dueDateUtc?: string | null;
  completedAtUtc?: string | null;
  updatedAtUtc?: string | null;
  priority?: string | null;
  citizenName?: string | null;
  citizenPhone?: string | null;
  socialMessageId?: string | null;
  jobNumber?: number | null;
  jobNumberYear?: number | null;
  ownerDepartmentName?: string | null;
  destinationDepartmentName?: string | null;
  locationMapsUrl?: string | null;
}

export interface CitizenDashboardMapPinsResponse {
  pins: CitizenDashboardMapPin[];
}

export interface Department {
  departmentId: string;
  tenantId: string;
  name: string;
  departmentType: string;
  parentDepartmentId: string | null;
  managerUserId: string | null;
  responsibleUserIds: string[];
  sourceType?: string;
}

export interface User {
  userId: string;
  tenantId: string;
  departmentId: string;
  username: string | null;
  displayName: string;
  email: string | null;
  roleCode: string;
  additionalRoleCodes?: string[] | null;
  isActive: boolean;
  isLocked?: boolean;
  failedLoginCount?: number;
  lastSuccessfulLoginAtUtc?: string | null;
  userSource: string;
  title: string | null;
  phone: string | null;
  mobilePhone?: string | null;
  departments?: DepartmentSummary[] | null;
}

export interface UserLookup {
  userId: string;
  departmentId: string;
  departmentName: string;
  displayName: string;
  email: string | null;
  roleCode: string;
  isActive: boolean;
  userSource: string;
  title?: string | null;
  phone?: string | null;
}

export interface DirectoryUserLookup {
  externalIdentityId: string;
  username: string;
  displayName: string;
  email: string | null;
  department: string | null;
  alreadyLinked: boolean;
  existingUserId: string | null;
  title: string | null;
  phone: string | null;
  mobilePhone?: string | null;
  /** LDAP DN OU — birim attribute değil (card #1764). */
  organizationalUnit?: string | null;
}

export interface UserManagementContext {
  localUsersEnabled: boolean;
  ldapEnabled: boolean;
}

export type TaskListScope = 'all' | 'mine' | 'department' | 'department-pool' | 'pending-approval';

export type TaskCurrentStatus =
  | 'Waiting'
  | 'Assigned'
  | 'InProgress'
  | 'PendingCloseApproval'
  | 'Completed'
  | 'Cancelled'
  | 'Rejected'
  | 'RevisionRequested';

export interface Task {
  taskId: string;
  tenantId: string;
  jobId: string;
  jobTitle: string | null;
  jobRequestType: JobRequestType | null;
  jobSourceType: string | null;
  jobNumber?: number | null;
  jobNumberYear?: number | null;
  title: string;
  description?: string;
  priority: string;
  currentStatus: TaskCurrentStatus;
  assignedDepartmentId: string | null;
  assignedDepartmentName?: string | null;
  assignedUserId: string | null;
  assignedUserDisplayName?: string | null;
  dueDateUtc: string | null;
  startDateUtc?: string | null;
  completedAtUtc?: string | null;
  completionPercentage?: number | null;
  estimatedHours?: number | null;
  actualHours?: number | null;
  notes?: string | null;
  revisionReason?: string | null;
  createdByDisplayName?: string | null;
  createdAtUtc?: string;
  ownerDisplayName?: string | null;
  attachments?: Attachment[];
  taskNumber?: number | null;
  taskNumberYear?: number | null;
  ownerDepartmentName?: string | null;
  updatedAtUtc?: string | null;
  createdByRoleCode?: string | null;
  ownerUserId?: string | null;
  assignedAtUtc?: string | null;
  // Bağlı talebin oluşturulma tarihi — "Talep Tarihi" sütunu için (card 629).
  jobCreatedAtUtc?: string | null;
  // Yöneticide bekleyen ek süre talebi var mı — gridview "(Ek süre talebi)" işareti (card 628).
  hasPendingExtraTimeRequest?: boolean;
  // Sonuçlanan en güncel ek süre talebi; Son Tarih altında gösterilir (card 772).
  lastExtraTimeRequestDecision?: 'Approved' | 'Rejected' | null;
  // Görevi atayan yöneticinin adı — talep detayı "Görev Detayları"nda "Atanmış (Yönetici)" (card #709).
  assigningManagerDisplayName?: string | null;
  // Yönlendirilmiş dış birim talebinin hedef departman notu.
  forwardReason?: string | null;
  // "Durum Değiştir" ile yapılan durum değişikliklerinin geçmişi (card #1541).
  statusChangeHistory?: TaskStatusChangeHistory[] | null;
  /** Bağlı talebin hedef birim yöneticisi onay anı — Yapılmakta tarihi (#3904). */
  jobTargetApprovedAtUtc?: string | null;
  neighborhood?: string | null;
  street?: string | null;
  streetNo?: string | null;
  citizenRequestNumber?: number | null;
  citizenRequestNumberYear?: number | null;
}

export interface TaskDetail {
  taskId: string;
  tenantId: string;
  jobId: string;
  jobTitle: string | null;
  jobRequestType: JobRequestType | null;
  jobSourceType: string | null;
  title: string;
  description: string;
  priority: string;
  currentStatus: TaskCurrentStatus;
  assignedDepartmentId: string | null;
  assignedUserId: string | null;
  startDateUtc: string | null;
  dueDateUtc: string | null;
  completedAtUtc: string | null;
  completionPercentage: number | null;
  estimatedHours: number | null;
  actualHours: number | null;
  notes: string | null;
  revisionReason: string | null;
  createdByDisplayName: string | null;
  createdAtUtc: string;
  // İptal Süreç tarihi — CancelTask audit / UpdatedAtUtc (card #1795).
  updatedAtUtc?: string | null;
  approvals: JobApprovalStep[];
  assignmentHistory: AssignmentHistory[];
  ownerDisplayName: string | null;
  attachments: Attachment[];
  assigningManagerDisplayName: string | null;
  assignedDepartmentName: string | null;
  assignedUserDisplayName: string | null;
  taskNumber: number | null;
  taskNumberYear: number | null;
  // Bildirim ve grid detaylarında ek süre marker'ları.
  hasPendingExtraTimeRequest?: boolean;
  lastExtraTimeRequestDecision?: 'Approved' | 'Rejected' | null;
  pendingExtraTimeRequesterDisplayName?: string | null;
  lastExtraTimeApproverDisplayName?: string | null;
  // Durumu belirleyen son işlemi yapan kullanıcı (iptal eden / tamamlayan) (card 642).
  statusActorDisplayName?: string | null;
  // "Durum Değiştir" ile yapılan durum değişikliklerinin geçmişi (card #2).
  statusChangeHistory?: TaskStatusChangeHistory[] | null;
  /** VT mesaj onayı — parent job yüklenmeden görev detayında (#3515). */
  citizenMessageApproverDisplayName?: string | null;
  citizenApprovalReleasedNote?: string | null;
  citizenOutboundMessage?: string | null;
  citizenOutboundEditorDisplayName?: string | null;
  citizenOutboundRelayerDisplayName?: string | null;
  citizenUpdatedCompletionNote?: string | null;
  citizenCompletionNoteEditorDisplayName?: string | null;
  citizenOriginalCompletionNote?: string | null;
  jobCancelReason?: string | null;
  /** Son Tarih düzenleyenleri — Talep Detayları ile aynı (#3890 r3). */
  dueDateChanges?: JobDueDateChange[] | null;
}

export interface TaskStatusChangeHistory {
  fromStatus: string | null;
  toStatus: string;
  reason: string | null;
  actorDisplayName: string | null;
  changedAtUtc: string;
}

export interface AssignmentHistory {
  assignmentId: string;
  fromDepartmentId: string | null;
  toDepartmentId: string | null;
  fromUserId: string | null;
  toUserId: string | null;
  actionType: string;
  actionDateUtc: string;
}

export interface Attachment {
  attachmentId: string;
  fileName: string;
  contentType: string;
  fileSizeBytes: number;
  url: string;
  uploadedAtUtc: string;
}

export type JobStatus =
  | 'Draft'
  | 'PendingOwnerApproval'
  | 'PendingExternalApproval'
  | 'Active'
  | 'Completed'
  | 'Rejected'
  | 'Cancelled'
  | 'RevisionRequested';

export type JobRequestType = 'InternalUnit' | 'ExternalUnit' | 'Citizen';
export type JobDepartmentRole = 'Owner' | 'Target' | 'Coordinating';
export type JobApprovalStatus = 'Pending' | 'Approved' | 'Rejected' | 'NotRequired';

export type JobListScope =
  | 'all'
  | 'mine'
  | 'my-department'
  | 'active'
  | 'department-pool'
  | 'pending-approval'
  | 'outgoing-department'
  | 'rejected'
  | 'returned-to-operator'
  | 'returned-forwarded-by-operator'
  | 'returned-cancelled';

export interface UpdateJobRequest {
  title: string;
  description: string;
  priority: string;
  startDateUtc: string | null;
  dueDateUtc: string | null;
  latitude?: number | null;
  longitude?: number | null;
  isProject?: boolean | null;
  neighborhood?: string | null;
  street?: string | null;
  streetNo?: string | null;
  openAddress?: string | null;
  targetDepartmentIds?: string[] | null;
  citizenName?: string | null;
  citizenPhone?: string | null;
  locationMapsUrl?: string | null;
}

export interface JobSummary {
  jobId: string;
  tenantId: string;
  title: string;
  status: JobStatus;
  priority: string;
  requestTags?: string[] | null;
  requestType: JobRequestType;
  isProject: boolean;
  isProjectCreatorRequested?: boolean;
  isProjectOwnerConfirmed?: boolean;
  citizenName: string | null;
  citizenPhone: string | null;
  citizenEmail?: string | null;
  ownerDepartmentId: string;
  ownerDepartmentName: string | null;
  startDateUtc: string | null;
  dueDateUtc: string | null;
  completedAtUtc: string | null;
  completionPercentage: number | null;
  isCoordinated: boolean;
  sourceType: string;
  taskCount: number;
  departments: JobDepartmentInfo[];
  createdAtUtc: string;
  jobNumber: number | null;
  jobNumberYear: number | null;
  createdByDisplayName: string | null;
  updatedAtUtc?: string | null;
  assignedUserDisplayName?: string | null;
  createdByRoleCode?: string | null;
  // Vatandaş talebi VT numarası (linkli sosyal mesajdan) — gridde VT- gösterimi (card #1077).
  citizenRequestNumber?: number | null;
  citizenRequestNumberYear?: number | null;
  // Talebin görevlerinde bekleyen/sonuçlanmış ek süre talebi — talep gridlerindeki işaretler (cards #1385/#1388).
  hasPendingExtraTimeRequest?: boolean;
  lastExtraTimeRequestDecision?: string | null;
  returnedToOperatorAtUtc?: string | null;
  returnedToOperatorReason?: string | null;
  returnedToOperatorByUserId?: string | null;
  returnedToOperatorFromDepartmentId?: string | null;
  returnedFromDepartmentName?: string | null;
  returnedByDisplayName?: string | null;
  citizenTerminalMessageReleasedAtUtc?: string | null;
  cancelledByRoleCode?: string | null;
  hadOverdueDueDate?: boolean;
  lastReturnedToOperatorAtUtc?: string | null;
  hasInterDepartmentForward?: boolean;
  plannedAtUtc?: string | null;
  neighborhood?: string | null;
  street?: string | null;
  streetNo?: string | null;
  /** e-Devlet talebini işe alan operatörün birimi. */
  createdByDepartmentName?: string | null;
}

export interface JobDueDateChange {
  actorDisplayName: string | null;
  changedAtUtc: string;
  dueDateUtc?: string | null;
}

export interface JobDepartmentInfo {
  jobDepartmentId: string;
  departmentId: string;
  departmentName: string | null;
  role: JobDepartmentRole;
  approvalStatus: JobApprovalStatus;
  requestedByUserId: string | null;
  approvedByUserId: string | null;
  approvedByDisplayName: string | null;
  requestedAtUtc: string | null;
  decidedAtUtc: string | null;
  rejectReason: string | null;
  notes: string | null;
}

export interface JobApprovalStep {
  approvalId: string;
  subjectType: string;
  subjectId: string;
  approverUserId: string;
  stepOrder: number;
  decision: string;
  decisionDateUtc: string | null;
  comment: string | null;
}

/** Talebe bir yöneticinin eklediği not; her yönetici talep başına yalnız kendi notunu yönetir. */
export interface JobManagerNote {
  noteId: string;
  authorUserId: string;
  authorDisplayName?: string | null;
  text: string;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

export interface JobDetail {
  jobId: string;
  tenantId: string;
  title: string;
  description: string;
  status: JobStatus;
  priority: string;
  requestType: JobRequestType;
  isProject: boolean;
  isProjectCreatorRequested?: boolean;
  isProjectOwnerConfirmed?: boolean;
  citizenName: string | null;
  citizenPhone: string | null;
  citizenEmail?: string | null;
  citizenHomePhone?: string | null;
  citizenWorkPhone?: string | null;
  citizenFax?: string | null;
  /** e-Devlet İletişim Adresi (BasvuranAcikAdres). */
  citizenContactAddress?: string | null;
  ownerDepartmentId: string;
  ownerDepartmentName: string | null;
  startDateUtc: string | null;
  dueDateUtc: string | null;
  completedAtUtc: string | null;
  completionPercentage: number | null;
  isCoordinated: boolean;
  sourceType: string;
  sourceRefId: string | null;
  cancelReason: string | null;
  latitude?: number | null;
  longitude?: number | null;
  neighborhood?: string | null;
  street?: string | null;
  streetNo?: string | null;
  openAddress?: string | null;
  locationMapsUrl?: string | null;
  createdByDisplayName: string | null;
  createdByRoleCode?: string | null;
  createdAtUtc: string;
  jobNumber: number | null;
  jobNumberYear: number | null;
  managerNote?: string | null;
  managerNotes?: JobManagerNote[] | null;
  /** Birim dışı talebin yönlendirilme sayısı (#6abf9c54). */
  forwardCount?: number;
  /** Son yönlendirmeyi yapan (önceki hedef) birim adı. */
  forwardedFromDepartmentName?: string | null;
  forwardedByDisplayName?: string | null;
  forwardedAtUtc?: string | null;
  forwardReason?: string | null;
  departments: JobDepartmentInfo[];
  tasks: Task[];
  approvals: JobApprovalStep[];
  attachments: Attachment[];
  // Durumu belirleyen kullanıcı (iptal/tamamlayan/onay bekleyen yönetici) + tamamlama notu (card 643).
  statusActorDisplayName?: string | null;
  completionNote?: string | null;
  // Talebin son güncellenme zamanı — "Talep Detayları"nda iptal tarihi olarak kullanılır (card #715).
  updatedAtUtc?: string | null;
  // Detay/yazdır VT- (liste özetiyle aynı, #r467).
  citizenRequestNumber?: number | null;
  citizenRequestNumberYear?: number | null;
  citizenOutboundMessage?: string | null;
  /** Mesajı Gönder anındaki onay notu — Tamamlama Notu (#2528). */
  citizenApprovalReleasedNote?: string | null;
  /** VT kaynak kanalı — Yazışmaya Git görünürlüğü (#3438). */
  sourceChannel?: string | null;
  /** sourceRefId yoksa job'a bağlı sosyal mesaj kimliği. */
  sourceSocialMessageId?: string | null;
  /** Vatandaşa gönderilecek mesaj onayı — Mesajı Onayla yapan kullanıcı (#3487/#3488). */
  citizenMessageApproverDisplayName?: string | null;
  /** Vatandaşa giden mesajı düzenleyen operatör (#3655/#3656). */
  citizenOutboundEditorDisplayName?: string | null;
  /** Mesaj düzenlenmeden iletildiyse gönderen operatör. */
  citizenOutboundRelayerDisplayName?: string | null;
  citizenUpdatedCompletionNote?: string | null;
  citizenCompletionNoteEditorDisplayName?: string | null;
  citizenOriginalCompletionNote?: string | null;
  citizenTaskAttachmentEditorDisplayName?: string | null;
  returnedToOperatorAtUtc?: string | null;
  returnedToOperatorReason?: string | null;
  returnedToOperatorFromDepartmentId?: string | null;
  returnedFromDepartmentName?: string | null;
  returnedByDisplayName?: string | null;
  hadOverdueDueDate?: boolean;
  dueDateChanges?: JobDueDateChange[];
  plannedAtUtc?: string | null;
  planRecordedAtUtc?: string | null;
  plannedByDisplayName?: string | null;
}

export interface SocialConversationEntry {
  entryId: string;
  direction: 'Inbound' | 'Outbound';
  content: string;
  mediaId: string | null;
  mediaMimeType: string | null;
  sentAt: string;
  senderLabel?: string | null;
  deliveryStatus?: 'Pending' | 'Sent' | 'Delivered' | 'Read' | 'Failed' | null;
  deliveryError?: string | null;
  deliveryStatusUpdatedAtUtc?: string | null;
  editedAtUtc?: string | null;
  editedByDisplayName?: string | null;
  relayedByDisplayName?: string | null;
  relatedJobTerminalStatus?: 'Completed' | 'Cancelled' | string | null;
  relatedJobTerminalNote?: string | null;
  relatedJobMessageApproverDisplayName?: string | null;
  socialMessageId?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export interface SocialMessage {
  socialMessageId: string;
  channel: string;
  citizenHandle: string;
  citizenName?: string | null;
  citizenPhone?: string | null;
  content: string | null;
  category: string | null;
  status: string;
  assignedDepartmentId: string | null;
  assignedDepartmentName: string | null;
  jobId: string | null;
  citizenRequestNumber: number | null;
  citizenRequestNumberYear: number | null;
  receivedAtUtc: string;
  updatedAtUtc: string | null;
  dueDateUtc?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  neighborhood?: string | null;
  street?: string | null;
  streetNo?: string | null;
  jobStatus?: string | null;
  jobCompletedAtUtc?: string | null;
  jobUpdatedAtUtc?: string | null;
  jobCreatedAtUtc?: string | null;
  plannedAtUtc?: string | null;
  taskCount?: number | null;
  citizenTerminalMessageReleasedAtUtc?: string | null;
  cancelledByRoleCode?: string | null;
  hadOverdueDueDate?: boolean;
  priority?: string | null;
  /** Mesaj bir WhatsApp vatandaş konuşmasına bağlıysa dolu gelir (detay yanıtı, card #1561). */
  citizenConversationId?: string | null;
}

export interface CitizenConversationSummary {
  citizenConversationId: string;
  citizenPhone: string;
  citizenName: string | null;
  lastMessageAt: string;
  unreadCount: number;
  isBlocked: boolean;
  lastMessagePreview: string | null;
  openTicketCount: number;
  lastMessageDirection?: 'Inbound' | 'Outbound' | null;
  latestCitizenRequestNumber?: number | null;
  latestCitizenRequestNumberYear?: number | null;
  latestTicketPriority?: string | null;
  latestTicketStatus?: string | null;
  assigneeDisplayName?: string | null;
  isRelevantToCurrentUser?: boolean;
  intakeCount?: number;
  inProgressCount?: number;
  completedCount?: number;
  cancelledCount?: number;
  label?: string | null;
  neighborhood?: string | null;
  street?: string | null;
  streetNo?: string | null;
  openAddress?: string | null;
  // "BEKLEMEDE" durumunda (gönderilmemiş) giden mesajı var mı — bildirim baloncuğu (card #1472).
  hasPendingOutboundMessage?: boolean;
  // Standart kullanıcı için bildirim çanından "Yazışmaya Git" modalını açabilmek için (card #1477).
  latestSocialMessageId?: string | null;
  // Son mesaj vatandaş değil personel tarafından yazıldıysa (kurum içi ileti veya henüz
  // gönderilmemiş yanıt), bildirim çanında vatandaş yerine gönderenin birimi/adı gösterilir (card #1497/#1500).
  lastStaffSenderDepartment?: string | null;
  lastStaffSenderDisplayName?: string | null;
  /** Latest linked social message channel (WhatsApp, Phone, …) for directory icon. */
  sourceChannel?: string | null;
  /** Operator cleared waiting-reply until the next inbound message. */
  waitingReplyClearedAtUtc?: string | null;
  /** Son mesaj sistem otomatik giden ileti — FAB bildirim sayacından düşülür (#2562). */
  lastMessageIsAutomaticOutbound?: boolean;
  /** Beklemede giden mesaj (personel + otomatik Tamamlandı/İptal) — WhatsApp Mesaj Onayı Bekleyen (#3330). */
  hasPendingMessageApproval?: boolean;
  /** İletilmemiş onay bekleyen mesajın kuyruk zamanı — liste saati (#3750). */
  pendingMessageApprovalAtUtc?: string | null;
  /** Operatör "Mesaj Onayı/Cevabı Verildi Yap" — iletilmemiş mesajı listeden düşürmez (#3750). */
  pendingApprovalClearedAtUtc?: string | null;
  /** Engellenenler: engelleyen görünen ad + zaman (#3560). */
  blockedByDisplayName?: string | null;
  blockedAtUtc?: string | null;
  blockedReason?: string | null;
  /** Konuşmada görünen son balonun saati (gelen veya giden) — liste sırası ve saati. */
  lastVisibleMessageAt?: string | null;
  lastMessageDeliveryStatus?: string | null;
  operatorLockedByUserId?: string | null;
  operatorLockedByDisplayName?: string | null;
  whatsAppProfileName?: string | null;
  whatsAppUsername?: string | null;
  whatsAppUserId?: string | null;
}

// Kurum içi (personel-arası) mesajlaşma — card #1539.
export interface InternalConversationSummary {
  internalConversationId: string;
  otherUserId: string;
  otherUserDisplayName: string;
  otherUserDepartmentName: string | null;
  otherUserTitle?: string | null;
  lastMessagePreview: string | null;
  lastMessageSenderUserId: string | null;
  lastMessageAtUtc: string;
  unreadCount: number;
}

export interface InternalMessage {
  internalMessageId: string;
  senderUserId: string;
  content: string;
  createdAtUtc: string;
  readAtUtc: string | null;
  attachment?: Attachment | null;
}

export interface InternalConversationDetail {
  internalConversationId: string | null;
  otherUserId: string;
  otherUserDisplayName: string;
  otherUserDepartmentName: string | null;
  otherUserTitle?: string | null;
  messages: InternalMessage[];
}

export interface CitizenConversationTimelineEntry {
  entryId: string;
  direction: 'Inbound' | 'Outbound';
  content: string;
  mediaId: string | null;
  mediaMimeType: string | null;
  sentAt: string;
  socialMessageId: string;
  senderLabel?: string | null;
  deliveryStatus?: 'Pending' | 'Sent' | 'Delivered' | 'Read' | 'Failed' | null;
  deliveryError?: string | null;
  deliveryStatusUpdatedAtUtc?: string | null;
  editedAtUtc?: string | null;
  editedByDisplayName?: string | null;
  relayedByDisplayName?: string | null;
  relatedJobTerminalStatus?: 'Completed' | 'Cancelled' | string | null;
  relatedJobTerminalNote?: string | null;
  relatedJobMessageApproverDisplayName?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  isAutomaticMessage?: boolean;
}

export interface CitizenConversationTicket {
  socialMessageId: string;
  status: string;
  receivedAtUtc: string;
  jobId: string | null;
  category: string | null;
  citizenRequestNumber?: number | null;
  citizenRequestNumberYear?: number | null;
  priority?: string | null;
  jobStatus?: string | null;
  jobNumber?: number | null;
  jobNumberYear?: number | null;
  departmentId?: string | null;
  departmentName?: string | null;
  assigneeDisplayName?: string | null;
  channel?: string | null;
  title?: string | null;
  dueDateUtc?: string | null;
  completedAtUtc?: string | null;
  updatedAtUtc?: string | null;
  openTaskCount?: number | null;
  targetApprovedAtUtc?: string | null;
  citizenName?: string | null;
  citizenPhone?: string | null;
  ownerDepartmentName?: string | null;
  destinationDepartmentName?: string | null;
}

export interface CitizenConversationDepartmentReview {
  reviewId: string;
  citizenConversationId: string;
  departmentId: string;
  departmentName: string;
  jobId: string;
  socialMessageId: string;
  requestedByUserId: string;
  requestedByDisplayName?: string | null;
  requestedByDepartmentName?: string | null;
  requestedAtUtc: string;
  citizenPhone?: string | null;
  citizenName?: string | null;
  /** Müdür ve sistem yöneticisi dışında (sorumlu, vatandaş talep yöneticisi) onay popup'ı yoktur. */
  dismissOnly?: boolean;
}

export interface CitizenConversationDetail {
  citizenConversationId: string;
  citizenPhone: string;
  citizenName: string | null;
  label: string | null;
  neighborhood: string | null;
  street: string | null;
  streetNo: string | null;
  openAddress: string | null;
  lastMessageAt: string;
  unreadCount: number;
  isBlocked: boolean;
  intakeCount: number;
  inProgressCount: number;
  completedCount: number;
  cancelledCount: number;
  lastInboundAt: string | null;
  timeline: CitizenConversationTimelineEntry[];
  tickets: CitizenConversationTicket[];
  pendingDepartmentReviewCount?: number;
  pendingDepartmentReviewDepartmentIds?: string[];
  operatorLockedByUserId?: string | null;
  operatorLockedByDisplayName?: string | null;
  whatsAppProfileName?: string | null;
  whatsAppUsername?: string | null;
  whatsAppUserId?: string | null;
}

export interface WhatsAppMessageTemplate {
  templateId: string;
  name: string;
  content: string;
  isActive: boolean;
  channel: string;
  isGeneral: boolean;
  autoReply: boolean;
  replyDelaySecs: number;
  hasKeyword: boolean;
  queryType: string;
  keywords: string[];
  timedReplyEnabled: boolean;
  timedReplyStartDate: string;
  timedReplyEndDate: string;
  timedReplyStartTime: string;
  timedReplyEndTime: string;
  timedReplyWeekendAllHours: boolean;
  activeDays: string[];
  metaLanguageCode?: string | null;
  metaExternalId?: string | null;
  metaStatus?: string | null;
}

export interface WhatsAppTemplatesSyncFromMetaResult {
  imported: number;
  updated: number;
  deactivated: number;
}

export interface UserQuickReplyTemplate {
  templateId: string;
  name: string;
  content: string;
  source?: 'user' | 'meta';
  metaLanguageCode?: string | null;
}

export interface RequestTag {
  tagId: string;
  name: string;
}

export interface AuditLog {
  auditLogId: string;
  tenantId: string;
  entityType: string;
  entityId: string;
  action: string;
  actorUserId: string | null;
  eventTimeUtc: string;
  details: string | null;
  // Log Detay sütununun bildirim gövdesi kalıbı için (card #1713).
  notes?: string | null;
  actorDisplayName?: string | null;
  entityNumber?: string | null;
  entityTitle?: string | null;
}

export interface SmsOutboundLogItem {
  smsOutboundLogId: string;
  tenantId: string;
  kind: string;
  recipientPhoneMasked: string;
  recipientPhone?: string | null;
  recipientDisplayName?: string | null;
  recipientUserId?: string | null;
  jobId?: string | null;
  socialMessageId?: string | null;
  taskId?: string | null;
  requestNumber?: string | null;
  success: boolean;
  provider?: string | null;
  providerCode?: string | null;
  providerMessage?: string | null;
  textLength: number;
  bodyPreview?: string | null;
  createdAtUtc: string;
  citizenDisplayName?: string | null;
}

export interface WhatsAppMessageApprovalLogItem {
  auditLogId: string;
  citizenName?: string | null;
  citizenPhone?: string | null;
  eventTimeUtc: string;
  action: string;
  actorDisplayName?: string | null;
  socialMessageId?: string | null;
  destinationName?: string | null;
  reviewerDisplayName?: string | null;
  citizenRequestNumber?: number | null;
  citizenRequestNumberYear?: number | null;
  jobId?: string | null;
  whatsAppUsername?: string | null;
  neighborhood?: string | null;
  street?: string | null;
  streetNo?: string | null;
}

export interface SmsOutboundLogsResponse {
  totalMatching: number;
  successCount: number;
  failureCount: number;
  items: SmsOutboundLogItem[];
}

export interface MailOutboundLogItem {
  mailOutboundLogId: string;
  tenantId: string;
  kind: string;
  recipientEmail: string;
  recipientDisplayName?: string | null;
  recipientUserId?: string | null;
  jobId?: string | null;
  taskId?: string | null;
  requestNumber?: string | null;
  subject?: string | null;
  success: boolean;
  errorMessage?: string | null;
  textLength: number;
  bodyPreview?: string | null;
  createdAtUtc: string;
}

export interface MailOutboundLogsResponse {
  totalMatching: number;
  successCount: number;
  failureCount: number;
  items: MailOutboundLogItem[];
}

export interface SupportRequest {
  supportRequestId: string;
  subject: string;
  message: string;
  pageContext: string | null;
  centralTicketNo: string | null;
  centralStatus: string | null;
  centralSyncError: string | null;
  createdAtUtc: string;
  submittedByDisplayName: string;
}

export interface MySupportRequestMessage {
  direction: string;
  authorName: string | null;
  body: string;
  createdAt: string;
}

export interface MySupportRequest {
  supportRequestId: string;
  subject: string;
  message: string;
  pageContext: string | null;
  centralTicketNo: string | null;
  centralStatus: string | null;
  centralSyncError: string | null;
  createdAtUtc: string;
  resolvedAtUtc?: string | null;
  priority?: string | null;
  messages: MySupportRequestMessage[];
  attachments: Attachment[];
}

export interface EntityAuditLogEntry {
  auditLogId: string;
  action: string;
  actorDisplayName: string;
  departmentName: string | null;
  statusAtEvent: string | null;
  notes: string | null;
  eventTimeUtc: string;
}

export interface TenantLookup {
  tenantId: string;
  municipalityName: string;
  displayName: string;
  deploymentMode: string;
  domain: string | null;
}

export interface TenantAppearance {
  themePreset: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  neutralColor: string;
  surfaceColor: string;
  backgroundColor: string;
  headerGradientFrom: string;
  headerGradientTo: string;
  sidebarBackgroundColor: string;
  sidebarForegroundColor: string;
  logoUrl?: string | null;
  loginLogoUrl?: string | null;
  popupLogoUrl?: string | null;
  loginBackgroundImageUrl?: string | null;
  loginPageDescription?: string | null;
  previousLogoUrl?: string | null;
  previousLoginLogoUrl?: string | null;
  previousPopupLogoUrl?: string | null;
  isCustomized: boolean;
}

export type TenantLogoKind = 'institution' | 'login' | 'popup';

export type TenantAppearanceInput = Omit<TenantAppearance, 'isCustomized'>;

export interface TenantLoginContext {
  tenants: TenantLookup[];
  resolvedTenant: TenantLookup | null;
  hideTenantSelector: boolean;
  requireTenantSelection: boolean;
  resolutionMode: string;
  host: string | null;
  appearance: TenantAppearance | null;
  licenseModules?: {
    citizenUsable: boolean;
    internalUsable: boolean;
  } | null;
  isTrustedNetwork?: boolean;
  requiresCaptcha?: boolean;
  recaptchaSiteKey?: string | null;
}

export interface TenantLdapSettings {
  enabled: boolean;
  host: string | null;
  port: number;
  useSsl: boolean;
  ignoreCertificateErrors: boolean;
  domain: string | null;
  searchBase: string | null;
  bindDn: string | null;
  hasBindPassword: boolean;
  userAttribute: string;
  canAuthenticate: boolean;
  canSearch: boolean;
  dailySyncEnabled?: boolean;
  dailySyncTime?: string | null;
}

export interface TenantAuthenticationPolicy {
  automaticSignInEnabled: boolean;
  automaticSignInMode: string;
  trustedNetworkCidrs: string[];
  trustedProxyCidrs: string[];
  identityHeaderName: string | null;
  requireSecondFactorOutsideTrustedNetwork: boolean;
  secondFactorProvider: string;
  codeLength: number;
  codeTtlSeconds: number;
  allowMockCodePreview: boolean;
  webhookUrl: string | null;
  recaptchaEnabled: boolean;
  canAttemptAutomaticSignIn: boolean;
  canIssueSecondFactor: boolean;
}

export interface InteractiveAuthenticationGrant {
  username: string;
  password: string;
}

export interface StartInteractiveAuthenticationResult {
  status: string;
  isTrustedNetwork: boolean;
  secondFactorRequiredOnSuccess: boolean;
  automaticSignInMode: string | null;
  authenticationMode: string | null;
  challengeId: string | null;
  deliveryDestination: string | null;
  message: string | null;
  expiresAtUtc: string | null;
  grant: InteractiveAuthenticationGrant | null;
  mockCodePreview: string | null;
  challengeWithNegotiate: boolean;
}

export interface VerifyInteractiveAuthenticationResult {
  status: string;
  authenticationMode: string | null;
  message: string | null;
  expiresAtUtc: string | null;
  grant: InteractiveAuthenticationGrant | null;
  mockCodePreview: string | null;
}

export interface DepartmentSummary {
  departmentId: string;
  name: string;
  departmentType: string;
  isPrimary: boolean;
}

export type LicenseModuleKey = 'citizen' | 'internal';

export interface LicenseModuleStatus {
  module: LicenseModuleKey;
  usable: boolean;
  status: string;
  validUntil: string | null;
  message: string | null;
  expiresAt: string | null;
  bundleId: string;
  hasStoredToken: boolean;
  source: string;
  testDisabled?: boolean;
}

export interface AuthUser {
  userId: string;
  username: string;
  displayName: string;
  email: string;
  role: string;
  additionalRoles?: string[];
  tenantId: string;
  tenantName: string;
  departmentId: string;
  departmentName?: string;
  userSource?: string;
}

export interface AuthSession {
  accessToken: string | null;
  expiresAt: number | null;
  user: AuthUser;
}

export interface TenantSettings {
  tenantId: string;
  municipalityName: string;
  displayName: string;
  deploymentMode: string;
  isActive: boolean;
  theme: string | null;
  domain: string | null;
  defaultSlaHours: number;
  rolePageAccessJson: string | null;
  /** Tim mobil uygulaması sayfa/rol matrisi (#6aaf7d54). */
  mobileRolePageAccessJson: string | null;
}

export interface SocialChannelStatus {
  configured: boolean;
  hasPrimaryCredential: boolean;
  hasSecondaryCredential: boolean;
}

export interface SocialSettingsStatus {
  x: SocialChannelStatus;
  facebook: SocialChannelStatus;
  instagram: SocialChannelStatus;
  whatsApp: SocialChannelStatus;
  eDevlet: SocialChannelStatus;
  email: SocialChannelStatus;
  whatsAppPublic?: {
    businessAccountId?: string | null;
    phoneNumberId?: string | null;
    webhookVerifyToken?: string | null;
  } | null;
}

export interface SocialSettingsSaveResult {
  message: string;
  configured: boolean;
}

export interface SocialConnectionTestResult {
  channel: string;
  connected: boolean;
  message: string;
}

export interface RoutingRule {
  ruleId: string;
  ruleName: string;
  keywords: string;
  targetDepartmentId: string;
  targetDepartmentName: string;
  priority: number;
  isActive: boolean;
}

export interface RoutingConfig {
  autoRoutingEnabled: boolean;
  rules: RoutingRule[];
}

export interface RoutingTestResult {
  targetDepartmentId: string | null;
  targetDepartmentName: string | null;
}

/** Durum bazlı hitap satırları; her kutu yalnız kendi durumunun mesajını etkiler. */
export interface CitizenAutoReplyGreetings {
  processingReceived: string;
  inProgress: string;
  completed: string;
  cancelled: string;
  smsProcessingReceived?: string;
  planned?: string;
}

export interface CitizenAutoReplyTemplates {
  processingReceived: string;
  inProgress: string;
  completed: string;
  cancelled: string;
  /** Durum hitabı boş kaldığında kullanılan tenant geneli hitap (eski kayıtların kaynağı). */
  greeting: string;
  greetings: CitizenAutoReplyGreetings;
  afterHoursManagerSms?: string;
  afterHoursStaffSms?: string;
  afterHoursManagerSmsEnabled?: boolean;
  afterHoursStaffSmsEnabled?: boolean;
  overdueManagerSms?: string;
  overdueManagerSmsEnabled?: boolean;
  overdueStaffSms?: string;
  overdueStaffSmsEnabled?: boolean;
  smsProcessingReceived?: string;
  smsProcessingReceivedEnabled?: boolean;
  /** Kapalıyken Yapılmakta otomatik mesajı WhatsApp ve çağrı SMS'ine gitmez. */
  inProgressEnabled?: boolean;
  planned?: string;
}

export interface WorkingHoursDaySchedule { day: number; from: string | null; to: string | null }
export interface WorkingHoursDepartmentOverride { departmentId: string; departmentName: string | null; isAlwaysOpen: boolean; schedule: WorkingHoursDaySchedule[] }
export interface WorkingHoursSchedule { isAlwaysOpen: boolean; schedule: WorkingHoursDaySchedule[] }
export interface WorkingHoursSettings { default: WorkingHoursSchedule; departmentOverrides: WorkingHoursDepartmentOverride[] }

/** Asistel (SOAP), JettMesaj (GET) ve Teknomart (REST) gerçek gönderim entegrasyonu olan sağlayıcılardır. */
export type SmsProvider = 'NetGSM' | 'Iletimerkezi' | 'Verimor' | 'Custom' | 'Asistel' | 'JettMesaj' | 'Infobip' | 'Teknormart';

/** Boş = henüz seçilmedi; dropdown placeholder (#6a6efa2c). */
export type SmsProviderSelection = SmsProvider | '';

/** FE listesi alfabetik etiket sırası (kart #6a6ed75c); Custom kaldırıldı (#6a6ef1a7).
 *  JettMesaj / Custom kayıtlı eski değer SettingsPage'de seçenek olarak eklenir. */
export const SMS_PROVIDER_OPTIONS: SmsProvider[] = [
  'Asistel',
  'Infobip',
  'Iletimerkezi',
  'NetGSM',
  'Teknormart',
  'Verimor',
];

export const SMS_SENDABLE_PROVIDERS: SmsProvider[] = ['Asistel', 'JettMesaj', 'Teknormart'];

/** Kayıtlı şifre varken input'ta gösterilen maske; API'ye asla gönderilmez (#6a6efd02). */
export const SMS_PASSWORD_MASK = '********';

export interface SmsSettings {
  isEnabled: boolean;
  /** Kapalıyken otomatik vatandaş SMS'leri gönderilmez, yalnız loglanır (simülasyon). */
  liveSendEnabled: boolean;
  provider: SmsProviderSelection;
  apiUrl: string | null;
  username: string | null;
  hasPassword: boolean;
  originator: string | null;
  /** Asistel'in verdiği chargedParty; yalnız Asistel SOAP çağrısında kullanılır. */
  chargedNumber: string | null;
}

export interface SmsSettingsUpdate {
  isEnabled: boolean;
  liveSendEnabled: boolean;
  provider: SmsProviderSelection;
  apiUrl: string | null;
  username: string | null;
  password: string | null;
  clearPassword: boolean;
  originator: string | null;
  chargedNumber: string | null;
}

export interface TestSmsResult {
  success: boolean;
  message: string;
}

export interface TestMailResult {
  success: boolean
  message: string
}


export type SyslogFormat = 'Syslog' | 'CEF'
export type SyslogTransport = 'UDP' | 'TCP'

export interface SyslogSettings {
  isEnabled: boolean
  host: string | null
  port: number
  format: SyslogFormat
  transport: SyslogTransport
}

export interface SyslogSettingsUpdate {
  isEnabled: boolean
  host: string | null
  port: number
  format: SyslogFormat
  transport: SyslogTransport
}

export type MailSecurityMode = 'None' | 'SMTPS' | 'STARTTLS'

export interface MailNotificationSettings {
  isEnabled: boolean
  smtpHostSpecified: boolean
  smtpHost: string | null
  portSpecified: boolean
  port: number
  authenticationEnabled: boolean
  username: string | null
  hasPassword: boolean
  securityMode: MailSecurityMode
  defaultReplyTo: string | null
  incomingMailEnabled: boolean
  incomingSubjectTemplate: string
  incomingBodyTemplate: string
  assignmentMailEnabled: boolean
  assignmentSubjectTemplate: string
  assignmentBodyTemplate: string
  excludedUsersEnabled: boolean
  excludedUserIds: string[]
  overdueMailEnabled: boolean
  overdueSubjectTemplate: string
  overdueBodyTemplate: string
  overdueTaskMailEnabled: boolean
  overdueTaskSubjectTemplate: string
  overdueTaskBodyTemplate: string
}

export interface MailNotificationSettingsUpdate {
  isEnabled: boolean
  smtpHostSpecified: boolean
  smtpHost: string | null
  portSpecified: boolean
  port: number
  authenticationEnabled: boolean
  username: string | null
  password: string | null
  clearPassword: boolean
  securityMode: MailSecurityMode
  defaultReplyTo: string | null
  recipientEmail?: string | null
  incomingMailEnabled?: boolean
  incomingSubjectTemplate?: string
  incomingBodyTemplate?: string
  assignmentMailEnabled?: boolean
  assignmentSubjectTemplate?: string
  assignmentBodyTemplate?: string
  excludedUsersEnabled?: boolean
  excludedUserIds?: string[]
  overdueMailEnabled?: boolean
  overdueSubjectTemplate?: string
  overdueBodyTemplate?: string
  overdueTaskMailEnabled?: boolean
  overdueTaskSubjectTemplate?: string
  overdueTaskBodyTemplate?: string
}

export interface FileStorageSettings {
  nasHost: string | null;
  nasShareName: string | null;
  nasRootFolder: string | null;
  nasProtocol: 'SMB/CIFS' | 'NFS';
  nasUsername: string | null;
  nasHasPassword: boolean;
  ftpHost: string | null;
  ftpPort: number;
  ftpPath: string | null;
  ftpProtocol: 'FTP' | 'FTPS' | 'SFTP';
  ftpUsername: string | null;
  ftpHasPassword: boolean;
}

export interface FileStorageSettingsUpdate {
  nasHost: string | null;
  nasShareName: string | null;
  nasRootFolder: string | null;
  nasProtocol: 'SMB/CIFS' | 'NFS';
  nasUsername: string | null;
  nasPassword: string | null;
  clearNasPassword: boolean;
  ftpHost: string | null;
  ftpPort: number;
  ftpPath: string | null;
  ftpProtocol: 'FTP' | 'FTPS' | 'SFTP';
  ftpUsername: string | null;
  ftpPassword: string | null;
  clearFtpPassword: boolean;
}

export interface DatabaseBackupSettings {
  nasHost: string | null;
  nasShareName: string | null;
  nasRootFolder: string | null;
  nasProtocol: 'SMB/CIFS' | 'NFS';
  nasUsername: string | null;
  nasHasPassword: boolean;
  scheduledEnabled: boolean;
  scheduledTime: string | null;
  scheduledDays: number[];
}

export interface DatabaseBackupSettingsUpdate {
  nasHost: string | null;
  nasShareName: string | null;
  nasRootFolder: string | null;
  nasProtocol: 'SMB/CIFS' | 'NFS';
  nasUsername: string | null;
  nasPassword: string | null;
  clearNasPassword: boolean;
}

export interface SlaWeekendSettings {
  excludeWeekends: boolean
  exemptDepartmentIds: string[]
}

export interface DueDateConstraints {
  excludeWeekends: boolean
  weekendDueDateMinLocal: string | null
}

export interface SlaWeekendSettingsUpdate {
  excludeWeekends: boolean
  exemptDepartmentIds: string[]
}

export interface InternalMessagesSettings {
  showUserTitleInMessages: boolean
}

export interface InternalMessagesSettingsUpdate {
  showUserTitleInMessages: boolean
}

export interface EDevletBasvuruSummary {
  basvuruId: string
  takipNo: string
  citizenFirstName: string
  citizenLastName: string
  basvuruTipi: string
  description: string
  mahalleAdi: string | null
  sokakCaddeAdi: string | null
  status: string
  createdAtUtc: string
  jobId: string | null
  jobDisplayNumber: string | null
  reopenedAtUtc: string | null
  citizenNotes: { at: string; kind: string; text: string }[]
  source?: 'TalepOneri' | 'Bilgilendirme' | string
  citizenPhone?: string | null
  citizenRequestNumber?: number | null
  citizenRequestNumberYear?: number | null
  disKapiNo?: string | null
  email?: string | null
  targetDepartmentName?: string | null
  dueDateUtc?: string | null
  isCancellation?: boolean
  informationNeighborhoods?: string | null
  displayStatus?: string | null
  jobStatus?: string | null
  jobCompletedAtUtc?: string | null
  jobUpdatedAtUtc?: string | null
  openTaskCount?: number
  jobPlannedAtUtc?: string | null
}

export interface EDevletBasvuruDetail {
  basvuruId: string
  citizenFirstName: string
  citizenLastName: string
  basvuruTipi: string
  description: string
  phoneNumbers: string[]
  email?: string | null
  mahalleAdi: string | null
  sokakCaddeAdi: string | null
  disKapiNo: string | null
  icKapiNo: string | null
  openAddress: string | null
  latitude: number | null
  longitude: number | null
  status: string
  createdAtUtc: string
  jobId: string | null
  attachments: { attachmentId: string; originalFileName: string }[]
}

/** Vatandaşa Gönderilecek Mesaj Onayı grid satırı (card #2039). */
export interface CitizenMessageApprovalRow {
  jobId: string
  socialMessageId: string
  channel: string
  citizenRequestNumber: number | null
  citizenRequestNumberYear: number | null
  requestDateUtc: string
  citizenName: string | null
  citizenPhone: string | null
  title: string
  dueDateUtc: string | null
  status: string
  note: string | null
  ownerDepartmentId: string
  ownerDepartmentName: string | null
  releasedAtUtc: string | null
  /** WA: Mesajı Onayla; SMS: operatör SMS onayı zamanı. */
  messageApprovedAtUtc: string | null
  /** Tamamlanmış: Durum pill alt satırı (#2067). */
  completedAtUtc: string | null
  /** İptal: Durum pill alt satırı — Giden grid ile aynı (#2067). */
  updatedAtUtc: string | null
  /** Giden/Tümü: Mesajı Onayı Yapan (#3530). */
  messageApproverDisplayName: string | null
  neighborhood?: string | null
  street?: string | null
  streetNo?: string | null
}

export interface AppNotification {
  notificationId: string
  taskId: string | null
  userId: string | null
  channel: string
  deliveryStatus: string
  title: string
  message: string
  isRead: boolean
  actionUrl: string | null
  sentAtUtc: string | null
  // AuditLog'dan türetilen akış satırı: tek tek okunamaz, "Hepsini okundu yap" ile temizlenir (card 634).
  isHistorical?: boolean
  // Talebi Reporter oluşturmuşsa turuncu birim adı; Operator'ın vatandaş talebiyse turuncu "Vatandaş Talebi" etiketi (cards #1072/#1078/#1087).
  titleTag?: string | null
  // titleTag "Vatandaş Talebi" olduğunda kaynak sosyal kanal — başlıkta kanal ikonu gösterilir (card #1846).
  titleTagChannel?: string | null
}

export interface IncomingRequestGridRow {
  id: string
  jobId: string
  displayNumber: string
  kind: 'internal' | 'external'
  statusDomain: 'task' | 'job'
  title: string
  status: string
  priority: string
  departmentName: string | null
  departmentId: string | null
  createdBy: string | null
  taskOwnerDisplayName: string | null
  dueDateUtc: string | null
  createdAtUtc: string | null
  detailsPath: string
  assignTargetDepartmentId: string | null
  pendingTargetApprovalDepartmentId: string | null
  approvedAtUtc: string | null
  ownerApprovedAtUtc: string | null
  completedAtUtc: string | null
  updatedAtUtc: string | null
  createdByRoleCode: string | null
  sourceChannel?: string | null
  isCitizenRequest?: boolean
  plannedAtUtc?: string | null
  neighborhood?: string | null
  street?: string | null
  streetNo?: string | null
  taskCount?: number
  targetApprovedAtUtc?: string | null
  hasPendingExtraTimeRequest?: boolean
  lastExtraTimeRequestDecision?: string | null
  forwardReason?: string | null
  forwardSourceDepartmentName?: string | null
}
