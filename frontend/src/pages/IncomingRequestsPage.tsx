import { Check, FileText, Search, X, XCircle } from 'lucide-react'
import { DueDatePill } from '../components/ui/due-date-pill'
import { GridExtraTimeMarkers } from '../components/ui/extra-time-markers'
import { DateCell } from '../components/ui/date-cell'
import { ScopeChipDateRange } from '../components/ui/scope-chip-date-range'
import { ClearPieFilterLink } from '../components/ui/ClearPieFilterLink'
import { ScopeChipButton } from '../components/ui/ScopeChipButton'
import { shortenBannerChipLabel } from '../utils/bannerChipLabel'
import { OverdueOnlyCheckbox } from '../components/ui/OverdueOnlyCheckbox'

function getScopeChipColorClass(value: string): string {
  if (value === 'pending-approval') return 'scope-chip--pending'
  if (value === 'approved') return 'scope-chip--approved'
  if (value === 'in-progress') return 'scope-chip--in-progress'
  if (value === 'overdue') return 'scope-chip--overdue'
  if (value === 'planned') return 'scope-chip--planned'
  if (value === 'completed') return 'scope-chip--completed'
  if (value === 'cancelled') return 'scope-chip--rejected'
  if (value === 'all') return 'scope-chip--all'
  return ''
}

// Talebin oluşturulma günü = bugün mü? (Onay Bekleyen "Yeni" rozeti, card 607 — Görevlerim ile aynı mantık)
function isCreatedToday(value: string | null | undefined): boolean {
  if (!value) return false
  const created = new Date(value)
  if (Number.isNaN(created.getTime())) return false
  const now = new Date()
  return created.getFullYear() === now.getFullYear()
    && created.getMonth() === now.getMonth()
    && created.getDate() === now.getDate()
}
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSortable } from '../hooks/useSortable'
import { FilterableTh } from '../components/ui/FilterableTh'
import { TruncatedText } from '../components/ui/TruncatedText'
import { EmptyCell } from '../components/ui/EmptyCell'
import { StatusPill } from '../components/ui/status-pill'
import { GridStatusLabel } from '../components/ui/GridStatusLabel'
import { useColumnFilters } from '../hooks/useColumnFilters'
import { useServerPagedGrid } from '../hooks/useServerPagedGrid'
import type { IncomingRequestGridRow } from '../types/platform'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'
import { invalidateJobs, invalidateTasks } from '../api/cacheInvalidation'
import { getActiveDepartmentId } from '../api/http'
import { Button } from '../components/ui/button'
import { ConfirmDialog } from '../components/ui/confirm-dialog'
import { emitPageToast } from '../components/ui/pageToast'
import type { ConfirmDialogState } from '../components/ui/confirm-dialog'
import { DisabledActionButton } from '../components/ui/DisabledActionButton'
import { TablePagination } from '../components/ui/table-pagination'
import { TableEmptyStateRows } from '../components/ui/table-empty-state-rows'
import { useAuth } from '../context/AuthContext'
import type { JobSummary, Task, User, SocialMessage } from '../types/platform'
import { getJobStatusTone, getLocale, getPriorityColorClass, getPriorityLabel, getStatusPillClass, getTaskDisplayStatus, getTaskStatusTone, formatOverdueInProgressStatus, shouldShowGridPrioritySubline } from '../utils/localization'
import { formatCitizenRequestNumber, getCitizenGridStatusDateFooterClass, getCitizenGridStatusDateUtc, getCitizenRequestStatusLabel, getCitizenRequestStatusTone, getUnitGridStatusDateUtc, isCitizenProcessingReceivedOverdue, isCitizenProcessingReceivedState, isCitizenRequestJob } from '../utils/citizenRequests'
import { getExternalUnitTargetDisplayStatus } from '../utils/externalUnitRequests'
import { isAssignableDepartmentUser } from '../utils/userDepartments'
import { ChannelIcon } from '../components/ui/channel-icon'
import { ForwardedRequestBadge } from '../components/jobs/ForwardedRequestBadge'
import { ReporterDepartmentCell } from '../components/ui/ReporterDepartmentCell'
import { FramedDepartmentStack } from '../components/jobs/my-request-detail/FramedDepartmentStack'
import { isReporterCreated, reporterGridValueClass, hasConcreteNumberDisplay } from '../utils/reporterHighlight'
import { getSelfRequestedOwnerUserId } from '../utils/ownerTaskRequest'
import { JobProjectConfirmationPrompt, JobProjectDeclaredNotice } from '../components/JobProjectModalSection'
import { JobsPage } from './JobsPage'
import { canCitizenRequestManagerActOnRow, hasCitizenRequestManagerRole } from '../utils/roleAccess'
import { isIncomingPendingApprovalOverdue, matchesIncomingStatusFilter } from '../utils/incomingRequestGrid'
import { matchesAddressSearch, matchesBannerSearch } from '../utils/bannerSearch'
import { ScopeChipAddressSearch } from '../components/ui/scope-chip-address-search'
import { shouldShowJobOverdueLabel, toDateTimePickerValue, toLocalDateKey } from '../utils/dateTimePicker'
import { isOpenPlannedJob } from '../utils/plannedJob'
import { isModuleUsable } from '../lib/licenseModules'

function resolveIncomingSourceChannel(
  job: { sourceType?: string | null; requestType?: string | null },
  social: SocialMessage | undefined,
): string | null {
  if (social?.channel) return social.channel
  const source = job.sourceType ?? ''
  if (source === 'EDevlet') return 'EDevlet'
  if (source === 'MobileApp') return 'MobileApp'
  if (source === 'Phone' || source === 'Call') return 'Phone'
  if (source === 'Email') return 'Email'
  if (source === 'WebForm') return 'WebForm'
  // Sosyal mesaj linki yoksa: chart ile aynı — unlinked SocialMessage = Çağrı/Phone
  // (GetCitizenChannelChartQuery.MapUnlinkedCitizenSourceToChannel). WhatsApp varsayma.
  if (source === 'SocialMessage') return 'Phone'
  if (job.requestType === 'Citizen') return null
  return null
}

function channelsMatch(rowChannel: string | null | undefined, filter: string): boolean {
  const a = (rowChannel ?? '').toLocaleLowerCase('tr')
  const b = filter.toLocaleLowerCase('tr')
  if (!b) return true
  if (a === b) return true
  // Dilim anahtarı / UI etiket alias'ları
  const aliases: Record<string, string[]> = {
    phone: ['phone', 'call', 'çağrı', 'cagri'],
    whatsapp: ['whatsapp'],
    edevlet: ['edevlet', 'e-devlet'],
    mobileapp: ['mobileapp', 'mobil', 'mobile'],
    email: ['email', 'e-posta', 'eposta'],
    webform: ['webform', 'web formu', 'webform'],
  }
  for (const group of Object.values(aliases)) {
    if (group.includes(a) && group.includes(b)) return true
  }
  return false
}

type IncomingStatusFilter = 'pending-approval' | 'approved' | 'overdue' | 'in-progress' | 'planned' | 'completed' | 'cancelled' | 'processing-received' | 'all'
type IncomingKindFilter = 'internal' | 'external' | 'all'

const STATUS_FILTERS: { value: IncomingStatusFilter; labelKey: string; fallback: string }[] = [
  { value: 'pending-approval', labelKey: 'jobs.scopes.pendingApprovalRequests', fallback: 'Onay Bekleyen' },
  { value: 'approved', labelKey: 'jobs.scopes.departmentPool', fallback: 'Onaylanan' },
  { value: 'in-progress', labelKey: 'jobs.outgoingViews.inProgress', fallback: 'Yapılmakta Olan' },
  { value: 'overdue', labelKey: 'jobs.scopes.overdue', fallback: 'Geciken' },
  { value: 'planned', labelKey: 'jobs.scopes.planned', fallback: 'Planlanan' },
  { value: 'completed', labelKey: 'jobs.scopes.completed', fallback: 'Tamamlanan' },
  { value: 'cancelled', labelKey: 'jobs.scopes.rejected', fallback: 'İptal' },
  { value: 'all', labelKey: 'jobs.scopes.all', fallback: 'Tümü' },
]

const KIND_FILTERS: { value: IncomingKindFilter; labelKey: string; fallback: string }[] = [
  { value: 'internal', labelKey: 'filters.requestFlow.internal', fallback: 'Birim İçi' },
  { value: 'external', labelKey: 'filters.requestFlow.external', fallback: 'Birim Dışı' },
  { value: 'all', labelKey: 'filters.requestFlow.all', fallback: 'Birim İçi/Birim Dışı' },
]

type IncomingRequestRow = {
  id: string
  jobId: string
  displayNumber: string
  kind: 'internal' | 'external'
  statusDomain: 'task' | 'job'
  title: string
  status: string
  priority: string
  departmentName: string | null
  /** Talep yeri birim id — kendi birim hariç yeşil çerçeve (#r520). */
  departmentId: string | null
  createdBy: string | null
  taskOwnerDisplayName: string | null
  dueDateUtc: string | null
  createdAtUtc: string | null
  detailsPath: string
  /** For Active external jobs where the active department is a target with no tasks yet: the target dept to assign staff for */
  assignTargetDepartmentId: string | null
  /** For coordinated external jobs awaiting this target department's approval */
  pendingTargetApprovalDepartmentId: string | null
  approvedAtUtc: string | null
  /** Sahip birim yöneticisi onay zamanı — Onay Bekleyen dış birim sıralaması (#6a6c9edc). */
  ownerApprovedAtUtc: string | null
  completedAtUtc: string | null
  updatedAtUtc: string | null
  createdByRoleCode: string | null
  cancelReturnStatus?: string
  sourceChannel?: string | null
  isCitizenRequest?: boolean
  plannedAtUtc?: string | null
  neighborhood?: string | null
  street?: string | null
  streetNo?: string | null
  taskCount?: number
  /** Hedef birim yöneticisi onay anı — Yapılmakta grid tarihi (#3904). */
  targetApprovedAtUtc?: string | null
  // Ek süre talebi işaretleri — tarih sütunları altında görev gridindeki ile aynı (cards #1385/#1388).
  hasPendingExtraTimeRequest?: boolean
  lastExtraTimeRequestDecision?: string | null
  // Yönlendirilen talep: hedef birim kaydının notu (yönlenme sebebi) — Talep No yanında rozet (card #1406).
  forwardReason?: string | null
  forwardSourceDepartmentName?: string | null
}

function formatDateTime(value: string | null | undefined, locale: string) {
  if (!value) return locale.startsWith('tr') ? 'Belirsiz' : 'Unspecified'
  return new Date(value).toLocaleString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getJobStatusLabel(t: ReturnType<typeof useTranslation>['t'], status: string): string {
  return t(`enum.jobStatus.${status}`, { defaultValue: status })
}

function getIncomingStatusLabel(t: ReturnType<typeof useTranslation>['t'], row: IncomingRequestRow): string {
  if (row.statusDomain === 'job' && isOpenPlannedJob(row)) {
    return t('jobs.statusLabel.planned', 'Plana Alındı')
  }
  if (row.statusDomain === 'task') {
    return getTaskDisplayStatus(t, { currentStatus: row.status, dueDateUtc: row.dueDateUtc })
  }

  if (row.status === 'Completed') return t('jobs.statusLabel.completed', 'Tamamlanan')
  if (row.status === 'Cancelled') return t('jobs.statusLabel.cancelled', 'İptal')
  if (row.status === 'Rejected') return t('jobs.statusLabel.rejected', 'Reddedildi')
  if (row.status === 'RevisionRequested') return t('jobs.statusLabel.returned', 'İade Edildi')
  // Vatandaş talebi: PendingExternalApproval → İşleme Alındı (card #1650 reopen); Onay Bekleyen değil.
  if (row.isCitizenRequest) {
    return getCitizenRequestStatusLabel(t, {
      status: row.status,
      taskCount: row.taskCount ?? 0,
      dueDateUtc: row.dueDateUtc,
    })
  }
  if (row.status === 'PendingOwnerApproval' || row.status === 'PendingExternalApproval') {
    return t('jobs.statusLabel.pendingApproval', 'Onay Bekleyen')
  }
  if (shouldShowJobOverdueLabel(row)) {
    return formatOverdueInProgressStatus(t)
  }
  if (row.kind === 'external') {
    const externalTargetStatus = getExternalUnitTargetDisplayStatus(t, {
      requestType: 'ExternalUnit',
      status: row.status,
      taskCount: row.taskCount,
    })
    if (externalTargetStatus) return externalTargetStatus
  }
  if (row.status === 'Active') return t('jobs.statusLabel.inProgress', 'Yapılmakta')
  return getJobStatusLabel(t, row.status)
}

function getIncomingStatusPillClass(row: IncomingRequestRow): string {
  if (row.statusDomain === 'job' && isOpenPlannedJob(row)) return getStatusPillClass('planned')
  // Vatandaş PendingExternalApproval satırları UI'da İşleme Alındı olabilir — pending tone kullanma (card #1650 reopen).
  if (row.isCitizenRequest && row.statusDomain === 'job') {
    if (isCitizenProcessingReceivedState({
      status: row.status,
      dueDateUtc: row.dueDateUtc,
      taskCount: row.taskCount,
    })) {
      return getStatusPillClass(getCitizenRequestStatusTone({
        status: row.status,
        dueDateUtc: row.dueDateUtc,
        taskCount: row.taskCount,
      }))
    }
    const normalizedStatus = row.status === 'PendingExternalApproval' ? 'Active' : row.status
    return getStatusPillClass(getJobStatusTone({ status: normalizedStatus, dueDateUtc: row.dueDateUtc }))
  }
  const tone = row.statusDomain === 'task'
    ? getTaskStatusTone({ currentStatus: row.status, dueDateUtc: row.dueDateUtc })
    : getJobStatusTone({ status: row.status, dueDateUtc: row.dueDateUtc })
  return getStatusPillClass(tone)
}

function getIncomingStatusFilter(value: string | null): IncomingStatusFilter {
  return value === 'overdue'
    || value === 'approved'
    || value === 'in-progress'
    || value === 'planned'
    || value === 'completed'
    || value === 'cancelled'
    || value === 'processing-received'
    || value === 'all'
    ? value
    : 'pending-approval'
}

function matchesStatusFilter(row: IncomingRequestRow, filter: IncomingStatusFilter): boolean {
  return matchesIncomingStatusFilter(row, filter)
}

function getIncomingKindFilter(value: string | null): IncomingKindFilter {
  return value === 'internal' || value === 'external' ? value : 'all'
}

function matchesKindFilter(row: IncomingRequestRow, filter: IncomingKindFilter): boolean {
  if (filter === 'internal') return row.kind === 'internal'
  if (filter === 'external') return row.kind === 'external'
  return true
}

function formatJobDisplayNumber(job: JobSummary): string {
  const year = job.jobNumberYear ?? new Date().getFullYear()
  if (job.jobNumber != null && job.jobNumberYear != null) {
    return `T-${year}-${job.jobNumber}`
  }
  return `T-${year}-Onay Bekleyen`
}

// Birime gelen iç talep satırında "Talep No" = bağlı olduğu talebin (job) numarası,
// görevin (task) numarası değil (card 536).
function formatInternalRequestNumber(task: Task): string {
  const year = task.jobNumberYear ?? new Date().getFullYear()
  if (task.jobNumber != null && task.jobNumberYear != null) {
    return `T-${task.jobNumberYear}-${task.jobNumber}`
  }
  return `T-${year}-Onay Bekleyen`
}

function toInternalRow(task: Task): IncomingRequestRow {
  return {
    id: task.taskId,
    jobId: task.jobId,
    displayNumber: formatInternalRequestNumber(task),
    kind: 'internal',
    statusDomain: 'task',
    title: task.title,
    status: task.currentStatus,
    priority: task.priority,
    departmentName: task.ownerDepartmentName ?? task.assignedDepartmentName ?? null,
    departmentId: null,
    createdBy: task.createdByDisplayName ?? null,
    taskOwnerDisplayName: task.assignedUserDisplayName ?? task.ownerDisplayName ?? null,
    dueDateUtc: task.dueDateUtc,
    // "Talep Tarihi" = talebin oluşturulma tarihi. Birim içi talepler onaylanınca görev o an
    // oluşturulduğundan görevin createdAt'i onay tarihini gösterir; bunun yerine bağlı talebin
    // (job) oluşturulma tarihi kullanılır ki onay sonrası tarih değişmesin (card 629).
    createdAtUtc: task.jobCreatedAtUtc ?? task.createdAtUtc ?? null,
    detailsPath: `/request-details?context=incoming&jobId=${task.jobId}`,
    assignTargetDepartmentId: null,
    pendingTargetApprovalDepartmentId: null,
    approvedAtUtc: task.createdAtUtc ?? null,
    ownerApprovedAtUtc: null,
    completedAtUtc: task.completedAtUtc ?? null,
    updatedAtUtc: task.updatedAtUtc ?? null,
    createdByRoleCode: task.createdByRoleCode ?? null,
    hasPendingExtraTimeRequest: task.hasPendingExtraTimeRequest,
    lastExtraTimeRequestDecision: task.lastExtraTimeRequestDecision,
    neighborhood: task.neighborhood,
    street: task.street,
    streetNo: task.streetNo,
  }
}

function toExternalRow(
  job: JobSummary,
  activeDeptId: string | null,
  socialByJobId: Map<string, SocialMessage>,
  locale: string,
  users: User[],
): IncomingRequestRow {
  const ownerDept = job.departments?.find(d => d.role === 'Owner')
  const activeTarget = activeDeptId
    ? job.departments?.find(d => d.role === 'Target' && d.departmentId === activeDeptId)
    : undefined
  const targetPending = activeTarget?.approvalStatus === 'Pending'
  const targetApproved = activeTarget?.approvalStatus === 'Approved' || activeTarget?.approvalStatus === 'NotRequired'
  const isCitizen = isCitizenRequestJob(job)
  const assignTargetDepartmentId = activeTarget && job.status === 'Active' && job.taskCount === 0
    && (targetApproved || (isCitizen && targetPending))
    ? activeTarget.departmentId
    : null
  const pendingTargetApprovalDepartmentId = targetPending && activeTarget && !isCitizen
    ? activeTarget.departmentId
    : null
  // Terminal taleplerde hedef onay bekliyor olsa bile durumu ezme — iptal VT'ler İşleme Alındı grid'ine düşmesin (#2812 reopen).
  const isTerminalJobStatus = job.status === 'Completed'
    || job.status === 'Cancelled'
    || job.status === 'Rejected'
    || job.status === 'RevisionRequested'
  const displayStatus = targetPending && !isTerminalJobStatus ? 'PendingExternalApproval' : job.status
  const linkedSocial = socialByJobId.get(job.jobId)
  const displayNumber = isCitizenRequestJob(job)
    ? formatCitizenRequestNumber(
      linkedSocial?.citizenRequestNumber != null
        ? linkedSocial
        : {
          citizenRequestNumber: job.citizenRequestNumber,
          citizenRequestNumberYear: job.citizenRequestNumberYear,
          createdAtUtc: job.createdAtUtc,
        },
      locale)
    : formatJobDisplayNumber(job)
  const sourceChannel = isCitizenRequestJob(job)
    ? resolveIncomingSourceChannel(job, linkedSocial)
    : null
  const forwardSourceUser = activeTarget?.requestedByUserId
    ? users.find(user => user.userId === activeTarget.requestedByUserId)
    : null
  const forwardSourceDepartmentName = forwardSourceUser?.departments?.find(department => department.isPrimary)?.name
    ?? forwardSourceUser?.departments?.[0]?.name
    ?? null
  return {
    id: job.jobId,
    jobId: job.jobId,
    displayNumber,
    sourceChannel,
    kind: 'external',
    statusDomain: 'job',
    title: job.title,
    status: displayStatus,
    priority: job.priority,
    departmentName: job.sourceType === 'EDevlet'
      ? (job.createdByDepartmentName?.trim() || forwardSourceDepartmentName || job.ownerDepartmentName)
      : job.ownerDepartmentName,
    // e-Devlet Talep Yeri operatörün birimidir. Sahip birim hedef olduğu için id eşleşmesi
    // yeşil çerçeveyi kapatmasın; kendi birim adı yine çerçevesiz kalır (#r520).
    departmentId: job.sourceType === 'EDevlet'
      && (job.createdByDepartmentName?.trim() || forwardSourceDepartmentName)
      && (job.createdByDepartmentName?.trim() || forwardSourceDepartmentName || '').toLocaleLowerCase('tr')
        !== (job.ownerDepartmentName ?? '').trim().toLocaleLowerCase('tr')
      ? null
      : job.ownerDepartmentId ?? null,
    createdBy: job.createdByDisplayName,
    taskOwnerDisplayName: job.assignedUserDisplayName ?? null,
    dueDateUtc: job.dueDateUtc,
    createdAtUtc: job.createdAtUtc,
    detailsPath: `/request-details?context=incoming&jobId=${job.jobId}`,
    assignTargetDepartmentId,
    pendingTargetApprovalDepartmentId,
    forwardReason: activeTarget?.notes?.trim() || null,
    forwardSourceDepartmentName,
    approvedAtUtc: activeTarget?.decidedAtUtc ?? ownerDept?.decidedAtUtc ?? null,
    ownerApprovedAtUtc: ownerDept?.decidedAtUtc ?? null,
    completedAtUtc: job.completedAtUtc,
    updatedAtUtc: job.updatedAtUtc ?? null,
    createdByRoleCode: job.createdByRoleCode ?? null,
    isCitizenRequest: isCitizen,
    neighborhood: job.neighborhood,
    street: job.street,
    streetNo: job.streetNo,
    taskCount: job.taskCount,
    targetApprovedAtUtc: job.departments
      ?.filter(department => department.role === 'Target' && department.decidedAtUtc)
      .map(department => department.decidedAtUtc as string)
      .sort()[0] ?? activeTarget?.decidedAtUtc ?? null,
    hasPendingExtraTimeRequest: job.hasPendingExtraTimeRequest,
    lastExtraTimeRequestDecision: job.lastExtraTimeRequestDecision,
    plannedAtUtc: job.plannedAtUtc ?? null,
  }
}

/** An external job belongs in *this department's* incoming list only when the active
 *  department is one of its targets and the owner-side workflow has made it visible.
 *  Current records use an Approved owner row; older/direct-manager records can already
 *  be Active while that row is incomplete, and must not disappear from the target pool. */
function isIncomingExternalForActiveDept(job: JobSummary, activeDeptId: string | null): boolean {
  if (job.status === 'PendingOwnerApproval') return false

  const ownerApproved = job.departments?.some(d => d.role === 'Owner' && d.approvalStatus === 'Approved') ?? false
  const isVisibleToTarget = ownerApproved
    || job.status === 'Active'
    || job.status === 'PendingExternalApproval'
  if (!isVisibleToTarget) return false
  if (!activeDeptId) return true
  return job.departments?.some(d => d.role === 'Target' && d.departmentId === activeDeptId) ?? false
}

function toPendingInternalJobRow(job: JobSummary): IncomingRequestRow {
  const ownerDept = job.departments?.find(d => d.role === 'Owner')
  return {
    id: job.jobId,
    jobId: job.jobId,
    displayNumber: formatJobDisplayNumber(job),
    kind: 'internal',
    statusDomain: 'job',
    title: job.title,
    status: job.status,
    priority: job.priority,
    departmentName: job.ownerDepartmentName,
    departmentId: job.ownerDepartmentId ?? null,
    createdBy: job.createdByDisplayName,
    taskOwnerDisplayName: job.assignedUserDisplayName ?? null,
    dueDateUtc: job.dueDateUtc,
    createdAtUtc: job.createdAtUtc,
    detailsPath: `/request-details?context=incoming&jobId=${job.jobId}`,
    assignTargetDepartmentId: null,
    pendingTargetApprovalDepartmentId: null,
    approvedAtUtc: ownerDept?.decidedAtUtc ?? null,
    ownerApprovedAtUtc: ownerDept?.decidedAtUtc ?? null,
    completedAtUtc: job.completedAtUtc,
    updatedAtUtc: job.updatedAtUtc ?? null,
    createdByRoleCode: job.createdByRoleCode ?? null,
    hasPendingExtraTimeRequest: job.hasPendingExtraTimeRequest,
    lastExtraTimeRequestDecision: job.lastExtraTimeRequestDecision,
    plannedAtUtc: job.plannedAtUtc ?? null,
    neighborhood: job.neighborhood,
    street: job.street,
    streetNo: job.streetNo,
  }
}

/** Onay Bekleyen: dış birim → sahip onay tarihi; birim içi → talep tarihi (#6a6c9edc). */
function getPendingApprovalSortTime(row: IncomingRequestRow): number {
  const raw = row.kind === 'external'
    ? (row.ownerApprovedAtUtc ?? row.approvedAtUtc ?? row.createdAtUtc)
    : row.createdAtUtc
  return raw ? new Date(raw).getTime() : 0
}

export function IncomingRequestsPage() {
  const { t, i18n } = useTranslation()
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const locale = getLocale(i18n.language)
  const { user } = useAuth()
  const isManagerLike = user?.role === 'Manager' || user?.role === 'SystemAdmin'
  const isCitizenRequestManager = hasCitizenRequestManagerRole(user)
  const canManageIncomingActions = isManagerLike || isCitizenRequestManager
  const [activeDeptId, setActiveDeptIdState] = useState(() => getActiveDepartmentId())
  const [tasks, setTasks] = useState<Task[]>([])
  const [jobs, setJobs] = useState<JobSummary[]>([])
  const [serverRows, setServerRows] = useState<IncomingRequestGridRow[]>([])
  const { trustedNetwork, serverPaged, serverTotalCount, serverChipCounts, loadGrid } = useServerPagedGrid()
  const incomingGridStateRef = useRef({ filters: {} as Record<string, string>, sortKey: null as string | null, sortDir: null as string | null })
  const [users, setUsers] = useState<User[]>([])
  const [socialMessages, setSocialMessages] = useState<SocialMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [incomingPage, setIncomingPage] = useState(1)
  const [incomingPageSize, setIncomingPageSize] = useState(10)
  const [filterFrom, setFilterFrom] = useState(() => toDateTimePickerValue(searchParams.get('from') ?? '') || (searchParams.get('from') ?? ''))
  const [filterTo, setFilterTo] = useState(() => toDateTimePickerValue(searchParams.get('to') ?? '') || (searchParams.get('to') ?? ''))
  const [searchText, setSearchText] = useState('')
  const [addressSearch, setAddressSearch] = useState('')
  const [overdueOnly, setOverdueOnly] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null)
  const [cancelModal, setCancelModal] = useState<{ row: IncomingRequestRow; reason: string; saving: boolean } | null>(null)
  const [departmentUsers, setDepartmentUsers] = useState<User[]>([])
  const [staffAssignModal, setStaffAssignModal] = useState<{
    jobId: string
    approvalType: 'owner' | 'assign' | 'target'
    targetDepartmentId?: string | null
    selectedUserIds: string[]
    selfRequestedOwnerUserId: string | null
    requiresProjectConfirmation: boolean
    showProjectNotice: boolean
    projectDecision: boolean | null
  } | null>(null)
  const [detailJobId, setDetailJobId] = useState<string | null>(null)
  const currentStatusFilter = getIncomingStatusFilter(searchParams.get('status'))
  const channelFilter = searchParams.get('channel')?.trim() || null
  const citizenOnly = searchParams.get('citizen') === '1'
  const currentStatusFilterMeta = STATUS_FILTERS.find(filter => filter.value === currentStatusFilter)
  const currentStatusFilterLabel = currentStatusFilter === 'processing-received'
    ? t('social.requestStatus.processingReceived', 'İşleme Alındı')
    : t(
      currentStatusFilterMeta?.labelKey ?? 'jobs.scopes.pendingApprovalRequests',
      currentStatusFilterMeta?.fallback ?? 'Onay Bekleyen Talepler',
    )
  const showKindFilters = isModuleUsable('internal')
  const currentKindFilter = showKindFilters ? getIncomingKindFilter(searchParams.get('kind')) : 'all'
  // Onaylanan grid'de Görevi Yapan/Sahibi sütunu yok (#6a6ca0bc).
  const showIncomingStatusColumn = currentStatusFilter === 'all'
    || currentStatusFilter === 'approved'
    || currentStatusFilter === 'overdue'
    || currentStatusFilter === 'processing-received'
  const showTaskOwnerColumn = ['in-progress', 'completed'].includes(currentStatusFilter)
  const hideIncomingGridMutations = currentStatusFilter === 'in-progress'
    || currentStatusFilter === 'overdue'
    || currentStatusFilter === 'all'
    || currentStatusFilter === 'approved'
  const incomingTableColumnCount = useMemo(() => {
    let count = 6
    if (showTaskOwnerColumn) count += 1
    // Son Tarih: Tamamlanan/İptal/Onaylanan görünümlerinde yok (#1384 / #2825).
    if (currentStatusFilter !== 'cancelled' && currentStatusFilter !== 'completed' && currentStatusFilter !== 'approved') count += 1
    // Onaylanan: Durum sütunu showIncomingStatusColumn ile zaten sayılır; yalnız Onay Tarihi eklenir.
    if (currentStatusFilter === 'approved') count += 1
    if (currentStatusFilter === 'completed') count += 1
    if (currentStatusFilter === 'cancelled') count += 1
    if (showIncomingStatusColumn) count += 1
    return count
  }, [currentStatusFilter, showIncomingStatusColumn, showTaskOwnerColumn])

  useEffect(() => {
    const handler = () => setActiveDeptIdState(getActiveDepartmentId())
    window.addEventListener('activeDepartmentChanged', handler)
    return () => window.removeEventListener('activeDepartmentChanged', handler)
  }, [])

  useEffect(() => {
    let cancelled = false
    if (trustedNetwork === null) return
    setLoading(true)
    Promise.all([
      trustedNetwork === false ? Promise.resolve([] as Task[]) : api.getTasks('all'),
      trustedNetwork === false ? Promise.resolve([] as JobSummary[]) : api.getJobs('my-department'),
      api.getUsers(),
      trustedNetwork === false ? Promise.resolve([] as SocialMessage[]) : api.getSocialMessages(),
      trustedNetwork === false
        ? loadGrid(
          async () => [] as IncomingRequestGridRow[],
          grid => api.getIncomingRequestsGrid(grid),
          {
            page: incomingPage,
            pageSize: incomingPageSize,
            search: searchText,
            view: currentStatusFilter,
            from: filterFrom,
            to: filterTo,
            addressSearch,
            overdueOnly,
            kind: currentKindFilter,
            channel: channelFilter ?? undefined,
            filters: incomingGridStateRef.current.filters,
            sortKey: incomingGridStateRef.current.sortKey,
            sortDir: incomingGridStateRef.current.sortDir,
          },
        )
        : Promise.resolve([] as IncomingRequestGridRow[]),
    ])
      .then(([taskList, jobList, userList, socialList, incomingRows]) => {
        if (cancelled) return
        setTasks(taskList)
        setJobs(jobList)
        setUsers(userList)
        setSocialMessages(socialList)
        setServerRows(incomingRows)
        const currentDeptId = getActiveDepartmentId() ?? user?.departmentId
        // Personel listesi + Vatandaş Talep Operatörü + atamayı yapan yöneticinin kendisi
        // (görevi kendine atayabilsin). Operator rolü kendi talebini görev olarak alabilmeli (card #1086).
        setDepartmentUsers(userList.filter(u => isAssignableDepartmentUser(u, currentDeptId ?? '', user?.userId)))
        setError(null)
      })
      .catch(err => { if (!cancelled) setError(err instanceof Error ? err.message : t('common.error')) })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [t, activeDeptId, trustedNetwork, incomingPage, incomingPageSize, searchText, currentStatusFilter, filterFrom, filterTo, addressSearch, overdueOnly, currentKindFilter, channelFilter, loadGrid]) // eslint-disable-line react-hooks/exhaustive-deps

  const reload = useCallback(async () => {
    try {
      if (trustedNetwork === false) {
        const incomingRows = await loadGrid(
          async () => [] as IncomingRequestGridRow[],
          grid => api.getIncomingRequestsGrid(grid),
          {
            page: incomingPage,
            pageSize: incomingPageSize,
            search: searchText,
            view: currentStatusFilter,
            from: filterFrom,
            to: filterTo,
            addressSearch,
            overdueOnly,
            kind: currentKindFilter,
            channel: channelFilter ?? undefined,
            filters: incomingGridStateRef.current.filters,
            sortKey: incomingGridStateRef.current.sortKey,
            sortDir: incomingGridStateRef.current.sortDir,
          },
        )
        setServerRows(incomingRows)
        setError(null)
        return
      }
      const [taskList, jobList, socialList] = await Promise.all([
        api.getTasks('all'),
        api.getJobs('my-department'),
        api.getSocialMessages(),
      ])
      setTasks(taskList)
      setJobs(jobList)
      setSocialMessages(socialList)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    }
  }, [t, trustedNetwork, loadGrid, incomingPage, incomingPageSize, searchText, currentStatusFilter, filterFrom, filterTo, addressSearch, overdueOnly, currentKindFilter, channelFilter])

  // Birime gelen havuz birden fazla yönetici tarafından değiştirilebildiği için
  // kullanıcı sayfayı yenilemeden diğer kullanıcıların onay/atama işlemlerini görür.
  useEffect(() => {
    const intervalId = window.setInterval(() => { void reload() }, 30_000)
    return () => window.clearInterval(intervalId)
  }, [reload])

  const handleApproveOwner = (jobId: string) => {
    const job = jobs.find(item => item.jobId === jobId)
    if (!job && serverPaged) {
      void api.getJobById(jobId).then(detail => {
        setStaffAssignModal({
          jobId,
          approvalType: 'owner',
          selectedUserIds: [],
          selfRequestedOwnerUserId: getSelfRequestedOwnerUserId(detail),
          requiresProjectConfirmation: detail.isProjectCreatorRequested === true,
          showProjectNotice: false,
          projectDecision: null,
        })
      }).catch(() => undefined)
      return
    }
    setStaffAssignModal({
      jobId,
      approvalType: 'owner',
      selectedUserIds: [],
      selfRequestedOwnerUserId: job ? getSelfRequestedOwnerUserId(job) : null,
      requiresProjectConfirmation: job?.isProjectCreatorRequested === true,
      showProjectNotice: false,
      projectDecision: null,
    })
  }

  // One-step external flow: the job is already Active in this department's pool —
  // just assign staff (create tasks), no approval call needed.
  const handleAssignStaff = (jobId: string) => {
    const job = jobs.find(item => item.jobId === jobId)
    if (!job && serverPaged) {
      void api.getJobById(jobId).then(detail => {
        setStaffAssignModal({
          jobId,
          approvalType: 'assign',
          selectedUserIds: [],
          selfRequestedOwnerUserId: null,
          requiresProjectConfirmation: false,
          showProjectNotice: detail.isProject === true,
          projectDecision: null,
        })
      }).catch(() => undefined)
      return
    }
    setStaffAssignModal({
      jobId,
      approvalType: 'assign',
      selectedUserIds: [],
      selfRequestedOwnerUserId: null,
      requiresProjectConfirmation: false,
      showProjectNotice: job?.isProject === true,
      projectDecision: null,
    })
  }

  const handleApproveTarget = (jobId: string, departmentId: string) => {
    const job = jobs.find(item => item.jobId === jobId)
    if (!job && serverPaged) {
      void api.getJobById(jobId).then(detail => {
        setStaffAssignModal({
          jobId,
          approvalType: 'target',
          targetDepartmentId: departmentId,
          selectedUserIds: [],
          selfRequestedOwnerUserId: getSelfRequestedOwnerUserId(detail),
          requiresProjectConfirmation: false,
          showProjectNotice: detail.isProject === true,
          projectDecision: null,
        })
      }).catch(() => undefined)
      return
    }
    setStaffAssignModal({
      jobId,
      approvalType: 'target',
      targetDepartmentId: departmentId,
      selectedUserIds: [],
      selfRequestedOwnerUserId: job ? getSelfRequestedOwnerUserId(job) : null,
      requiresProjectConfirmation: false,
      showProjectNotice: job?.isProject === true,
      projectDecision: null,
    })
  }

  const handleStaffAssignConfirm = async () => {
    if (!staffAssignModal) return
    const { jobId, approvalType, targetDepartmentId, selectedUserIds, requiresProjectConfirmation, projectDecision } = staffAssignModal
    if (approvalType === 'owner' && requiresProjectConfirmation && projectDecision === null) {
      setError(t('jobs.projectConfirmationRequired', 'Proje niteliği onayı zorunludur.'))
      return
    }
    setStaffAssignModal(null)
    setError(null)
    try {
      if (approvalType === 'owner') {
        await api.approveJobOwner(jobId, null, requiresProjectConfirmation ? projectDecision : null)
        invalidateJobs(queryClient, jobId)
      }
      if (approvalType === 'target' && targetDepartmentId) {
        await api.approveJobTarget(jobId, targetDepartmentId)
        invalidateJobs(queryClient, jobId)
      }
      const selectedUserId = selectedUserIds[0]
      if (selectedUserId) {
        const jobDetail = await api.getJobById(jobId)
        const taskIds = jobDetail.tasks.map(t => t.taskId)
        if (taskIds.length === 0) {
          await api.createTask({
            jobId,
            title: jobDetail.title,
            description: jobDetail.description,
            priority: jobDetail.priority,
            startDateUtc: jobDetail.startDateUtc,
            dueDateUtc: null,
            assignedDepartmentId: getActiveDepartmentId() ?? undefined,
            assignedUserId: selectedUserId,
          })
        } else {
          await Promise.all(
            taskIds.map(taskId => api.assignTask(taskId, undefined, selectedUserId))
          )
        }
        invalidateTasks(queryClient, undefined, jobId)
      }
      if (approvalType === 'owner' || approvalType === 'target' || approvalType === 'assign') {
        emitPageToast(t('jobs.actions.approveSuccess', 'Talep onaylandı.'))
      }
      await reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    }
  }

  const handleApproveClose = (taskId: string) => {
    setConfirmDialog({
      message: t('tasks.approveCloseConfirm', 'Bu görevi tamamlandı olarak onaylamak istediğinizden emin misiniz?'),
      variant: 'primary',
      confirmLabel: t('common.approve', 'Onayla'),
      onConfirm: async () => {
        setError(null)
        try {
          await api.approveTaskClose(taskId)
          invalidateTasks(queryClient, taskId)
          emitPageToast(t('tasks.actions.approveCloseSuccess', 'Görev kapatma onaylandı.'))
          await reload()
        } catch (err) {
          setError(err instanceof Error ? err.message : t('common.error'))
        }
      },
    })
  }

  const openCancelReturn = (row: IncomingRequestRow) => {
    setCancelModal({ row, reason: '', saving: false })
  }

  const handleCancelConfirm = async () => {
    if (!cancelModal || !cancelModal.reason.trim()) return
    const { row, reason } = cancelModal
    const isPending = !(row.status === 'Active' || row.status === 'Waiting' || row.status === 'Assigned' || row.status === 'InProgress' || row.status === 'PendingCloseApproval')
    setCancelModal(m => m ? { ...m, saving: true } : null)
    try {
      setError(null)
      if (isPending && row.status === 'PendingOwnerApproval') {
        await api.rejectJobOwner(row.jobId, reason.trim())
      } else {
        await api.cancelJob(row.jobId, reason.trim())
      }
      invalidateJobs(queryClient, row.jobId)
      emitPageToast(t('jobs.actions.cancelSuccess', 'Talep iptal edildi.'), 'error')
      setCancelModal(null)
      await reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
      setCancelModal(m => m ? { ...m, saving: false } : null)
    }
  }

  const socialByJobId = useMemo(() => {
    const map = new Map<string, SocialMessage>()
    for (const message of socialMessages) {
      if (message.jobId) map.set(message.jobId, message)
    }
    return map
  }, [socialMessages])

  const rows = useMemo(() => {
    if (serverPaged) return serverRows as IncomingRequestRow[]
    const internalTasks = tasks.filter(task => task.jobRequestType === 'InternalUnit')
    const internalRows = internalTasks.map(toInternalRow)
    // jobIds that already have task rows — skip the job-level row for these
    const jobIdsWithTasks = new Set(internalTasks.map(t => t.jobId))
    const pendingInternalJobRows = jobs
      .filter(job => job.requestType === 'InternalUnit' && !jobIdsWithTasks.has(job.jobId))
      .map(toPendingInternalJobRow)
    const externalRows = jobs
      .filter(job => (job.requestType === 'ExternalUnit' || job.requestType === 'Citizen') && isIncomingExternalForActiveDept(job, activeDeptId))
      .map(job => toExternalRow(job, activeDeptId, socialByJobId, locale, users))

    return [...internalRows, ...pendingInternalJobRows, ...externalRows].sort((a, b) => {
      const aTime = a.createdAtUtc ? new Date(a.createdAtUtc).getTime() : 0
      const bTime = b.createdAtUtc ? new Date(b.createdAtUtc).getTime() : 0
      return bTime - aTime
    })
  }, [jobs, tasks, activeDeptId, socialByJobId, locale, users, serverPaged, serverRows])

  // Bir satırın bir sütunundaki görünen metni döndürür; hem kolon filtreleri hem banner araması kullanır.
  const getColumnValue = useCallback((key: string, r: IncomingRequestRow): string => {
    if (key === 'status') return getIncomingStatusLabel(t, r)
    if (key === 'cancelReturnStatus') return 'İptal'
    if (key === 'displayNumber') return r.displayNumber
    if (key === 'forwardReason') return [r.forwardSourceDepartmentName, r.forwardReason].filter(Boolean).join(' ')
    // Talep Yeri + Oluşturan tek kolon — filtre ikisini de arasın (#6a6c52d8).
    if (key === 'createdBy') return [r.departmentName, r.createdBy].filter(Boolean).join(' ')
    if (key === 'priority') return getPriorityLabel(t, r.priority)
    if (key === 'createdAtUtc') return formatDateTime(r.createdAtUtc, locale)
    if (key === 'dueDateUtc') return formatDateTime(r.dueDateUtc, locale)
    if (key === 'approvedAtUtc') return formatDateTime(r.approvedAtUtc, locale)
    if (key === 'completedAtUtc') return formatDateTime(r.completedAtUtc, locale)
    if (key === 'updatedAtUtc') return formatDateTime(r.updatedAtUtc, locale)
    return String((r as unknown as Record<string, unknown>)[key] ?? '')
  }, [t, locale])

  // Banner aramasının tarayacağı tüm sütunlar (sadece Başlık değil).
  const SEARCH_COLUMN_KEYS = ['displayNumber', 'forwardReason', 'priority', 'departmentName', 'createdBy', 'title', 'taskOwnerDisplayName', 'status']

  const visibleRows = useMemo(() => {
    if (serverPaged) return rows
    let result = rows
      .filter(row => matchesStatusFilter(row, currentStatusFilter))
      .filter(row => matchesKindFilter(row, currentKindFilter))
    if (isCitizenRequestManager || citizenOnly) {
      result = result.filter(row => row.isCitizenRequest)
    }
    if (channelFilter) {
      result = result.filter(row => channelsMatch(row.sourceChannel, channelFilter))
    }
    if (filterFrom || filterTo) {
      const useDueDatePeriod = currentStatusFilter === 'overdue'
      const fromDay = toLocalDateKey(filterFrom)
      const toDay = toLocalDateKey(filterTo)
      result = result.filter(row => {
        const raw = useDueDatePeriod ? row.dueDateUtc : row.createdAtUtc
        if (!raw) return false
        const d = toLocalDateKey(raw)
        if (fromDay && d < fromDay) return false
        if (toDay && d > toDay) return false
        return true
      })
    }
    if (searchText.trim()) {
      result = result.filter(row => matchesBannerSearch(
        searchText,
        SEARCH_COLUMN_KEYS.map(key => getColumnValue(key, row)),
      ))
    }
    if (addressSearch.trim()) {
      result = result.filter(row => matchesAddressSearch(addressSearch, row.neighborhood, row.street, row.streetNo))
    }
    if (overdueOnly) {
      result = result.filter(row => matchesStatusFilter(row, 'overdue'))
    }
    return result
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addressSearch, currentKindFilter, currentStatusFilter, isCitizenRequestManager, citizenOnly, channelFilter, overdueOnly, rows, filterFrom, filterTo, searchText, getColumnValue])

  const incomingOverdueCount = useMemo(() => {
    if (serverPaged) return serverChipCounts?.overdue ?? 0
    let result = rows
      .filter(row => matchesStatusFilter(row, 'overdue'))
      .filter(row => matchesKindFilter(row, currentKindFilter))
    if (isCitizenRequestManager || citizenOnly) {
      result = result.filter(row => row.isCitizenRequest)
    }
    if (channelFilter) {
      result = result.filter(row => channelsMatch(row.sourceChannel, channelFilter))
    }
    return result.length
  }, [rows, isCitizenRequestManager, citizenOnly, channelFilter, currentKindFilter, serverPaged, serverChipCounts?.overdue])

  const incomingPlannedCount = useMemo(() => {
    if (serverPaged) return serverChipCounts?.planned ?? 0
    let result = rows
      .filter(row => matchesStatusFilter(row, 'planned'))
      .filter(row => matchesKindFilter(row, currentKindFilter))
    if (isCitizenRequestManager || citizenOnly) {
      result = result.filter(row => row.isCitizenRequest)
    }
    if (channelFilter) {
      result = result.filter(row => channelsMatch(row.sourceChannel, channelFilter))
    }
    return result.length
  }, [rows, isCitizenRequestManager, citizenOnly, channelFilter, currentKindFilter, serverPaged, serverChipCounts?.planned])

  useEffect(() => { setIncomingPage(1) }, [filterFrom, filterTo, searchText, overdueOnly])

  const { sortKey: incomingSortKey, sortDir: incomingSortDir, toggleSort: _toggleIncomingSort, sortItems: sortIncoming } = useSortable()
  const { filters: incomingFilters, setFilter: setIncomingFilter, clearFilters: clearIncomingFilters, matchesFilters: incomingMatchesFilters, hasActiveFilters: hasActiveIncomingColumnFilters } = useColumnFilters()
  const defaultIncomingSortKey = incomingSortKey
    ? incomingSortKey
    : currentStatusFilter === 'completed'
      ? 'completedAtUtc'
      : currentStatusFilter === 'cancelled'
        ? 'updatedAtUtc'
        : currentStatusFilter === 'planned'
          ? 'plannedAtUtc'
          : currentStatusFilter === 'approved'
            ? 'approvedAtUtc'
            : currentStatusFilter === 'in-progress'
              ? 'updatedAtUtc'
              : currentStatusFilter === 'pending-approval'
                ? 'pendingApprovalSort'
                : 'createdAtUtc'
  incomingGridStateRef.current = {
    filters: incomingFilters,
    sortKey: defaultIncomingSortKey,
    sortDir: incomingSortKey ? incomingSortDir : 'desc',
  }
  useEffect(() => {
    if (trustedNetwork !== false) return
    void reload()
  }, [incomingFilters, incomingSortKey, incomingSortDir]) // eslint-disable-line react-hooks/exhaustive-deps

  const columnFilteredRows = useMemo(
    // cancelReturnStatus'u satıra ekle ki sıralama (obj[sortKey]) çalışsın; filtre getColumnValue ile.
    () => {
      const mapped = visibleRows.map(row => ({ ...row, cancelReturnStatus: 'İptal' }))
      return serverPaged ? mapped : mapped.filter(row => incomingMatchesFilters(row, getColumnValue))
    },
    [visibleRows, incomingMatchesFilters, getColumnValue, serverPaged],
  )

  useEffect(() => { setIncomingPage(1) }, [incomingFilters])

  useEffect(() => {
    queueMicrotask(() => {
      setIncomingPage(1)
      clearIncomingFilters()
      setConfirmDialog(null)
      setCancelModal(null)
      setStaffAssignModal(null)
      setError(null)
    })
  }, [activeDeptId, clearIncomingFilters])

  const toggleIncomingSort = (key: string) => {
    _toggleIncomingSort(key)
    setIncomingPage(1)
  }

  const pagedRows = useMemo(
    () => {
      // Tamamlanan/İptal görünümlerinde en yeni tamamlanma/iptal tarihli en üstte varsayılan sırala (card #722).
      const isCompleted = currentStatusFilter === 'completed'
      const isCancelled = currentStatusFilter === 'cancelled'
      const isApproved = currentStatusFilter === 'approved'
      const isPlanned = currentStatusFilter === 'planned'
      const isInProgress = currentStatusFilter === 'in-progress'
      const isPendingApproval = currentStatusFilter === 'pending-approval'
      let base = columnFilteredRows
      if (isCompleted || isCancelled || isApproved || isPlanned || isInProgress) {
        base = [...columnFilteredRows].sort((a, b) => {
          const actionTime = (row: typeof a) => isCompleted
            ? row.completedAtUtc
            : isCancelled
              ? row.updatedAtUtc
              : isPlanned
                ? (row.plannedAtUtc ?? row.updatedAtUtc)
                : isApproved
                  ? (row.approvedAtUtc ?? row.updatedAtUtc)
                  : (row.updatedAtUtc ?? row.createdAtUtc)
          return new Date(actionTime(b) ?? 0).getTime() - new Date(actionTime(a) ?? 0).getTime()
        })
      } else if (isPendingApproval) {
        // Dış birim: sahip onay tarihi; birim içi: talep tarihi — en yeni üstte (#6a6c9edc).
        base = [...columnFilteredRows].sort(
          (a, b) => getPendingApprovalSortTime(b) - getPendingApprovalSortTime(a),
        )
      }
      if (serverPaged) return sortIncoming(base)
      return sortIncoming(base).slice((incomingPage - 1) * incomingPageSize, incomingPage * incomingPageSize)
    },
    [columnFilteredRows, incomingPage, incomingPageSize, sortIncoming, currentStatusFilter, serverPaged],
  )

  const setStatusFilter = (filter: IncomingStatusFilter) => {
    const nextParams = new URLSearchParams(searchParams)
    if (filter === 'pending-approval') nextParams.delete('status')
    else nextParams.set('status', filter)
    setSearchParams(nextParams, { replace: true })
    setIncomingPage(1)
    setIncomingPage(1)
    clearIncomingFilters()
  }

  const setKindFilter = (filter: IncomingKindFilter) => {
    const nextParams = new URLSearchParams(searchParams)
    if (filter === 'all') nextParams.delete('kind')
    else nextParams.set('kind', filter)
    setSearchParams(nextParams, { replace: true })
    setIncomingPage(1)
    clearIncomingFilters()
  }

  const canApproveRow = (row: IncomingRequestRow) =>
    canManageIncomingActions
    && canCitizenRequestManagerActOnRow(user, row)
    && (
      (row.statusDomain === 'job' && row.status === 'PendingOwnerApproval')
      || (row.statusDomain === 'job' && Boolean(row.pendingTargetApprovalDepartmentId))
      || (row.statusDomain === 'job' && Boolean(row.assignTargetDepartmentId))
      || (row.statusDomain === 'task' && row.status === 'PendingCloseApproval')
    )

  // Onay Bekleyen Talepler görünümünde onaylanamayan satırlarda da (ör. dış onay bekleyen) İşlemler
  // sütunu tutarlı kalsın diye pasif "Onayla" gösterilir (card #1409).
  const shouldShowDisabledApprove = (row: IncomingRequestRow) =>
    canManageIncomingActions
    && !hideIncomingGridMutations
    && currentStatusFilter === 'pending-approval'
    && !canApproveRow(row)

  const isInternalAlreadyApproved = (row: IncomingRequestRow) =>
    row.kind === 'internal'
    && row.status !== 'PendingOwnerApproval'
    && (
      row.status === 'Active'
      || row.status === 'Waiting'
      || row.status === 'Assigned'
      || row.status === 'InProgress'
      || row.status === 'PendingCloseApproval'
    )

  const canCancelRow = (row: IncomingRequestRow) =>
    canManageIncomingActions
    && canCitizenRequestManagerActOnRow(user, row)
    && !isInternalAlreadyApproved(row)
    && (
      row.status === 'PendingOwnerApproval' ||
      row.status === 'PendingExternalApproval' ||
      row.status === 'Active' ||
      row.status === 'Waiting' ||
      row.status === 'Assigned' ||
      row.status === 'InProgress' ||
      row.status === 'PendingCloseApproval'
    )

  const shouldShowDisabledCancel = (row: IncomingRequestRow) =>
    canManageIncomingActions
    && !hideIncomingGridMutations
    && !canCancelRow(row)
    && isInternalAlreadyApproved(row)

  return (
    <div className="page-stack desktop-page-shell incoming-requests-page">
      <header className="sticky-page-header">
        <div className="page-header-row">
          <div className="space-y-1">
            {/* Banner ilk satır = seçili sekme metni (card #1700; Taleplerim ile aynı kalıp). */}
            <div className="page-kicker">{currentStatusFilterLabel}</div>
            <h1 className="page-title">{t('nav.incomingRequests', 'Birime Gelen Talepler')}</h1>
            <p className="page-subtitle">{t('incomingRequests.subtitle', 'Birim içi/dışı gelen talepleri durumlarına göre takip edin.')}</p>
          </div>
          <div className="ml-auto mt-auto shrink-0">
            <div className="scope-chips-filters">
              <ScopeChipAddressSearch value={addressSearch} onChange={setAddressSearch} />
              <div className="scope-chip-search-wrap">
                <Search className="scope-chip-search-icon size-3 shrink-0 text-slate-400" aria-hidden="true" />
                <input
                  type="text"
                  className="scope-chip-search-input"
                  placeholder={t('common.search', 'Ara...')}
                  value={searchText}
                  onChange={e => setSearchText(e.target.value)}
                />
                {searchText && (
                  <button type="button" onClick={() => setSearchText('')} className="scope-chip-search-clear shrink-0 font-extrabold transition-colors" aria-label="Temizle">
                    <X className="size-3.5" strokeWidth={3} />
                  </button>
                )}
              </div>
              {/* Talep Oluştur'daki ile aynı takvim tasarımı (DateTimePicker), tarih aralığı için iki seçici. */}
              <ScopeChipDateRange from={filterFrom} to={filterTo} onFromChange={setFilterFrom} onToChange={setFilterTo} forceDown />
            </div>
          </div>
        </div>
      </header>

      <nav className="scope-chips" aria-label={t('nav.incomingRequests', 'Birime Gelen Talepler')}>
        {STATUS_FILTERS.map(filter => (
          <ScopeChipButton
            key={filter.value}
            type="button"
            className={`scope-chip ${getScopeChipColorClass(filter.value)}${filter.value === currentStatusFilter ? ' active' : ''}`}
            badgeCount={filter.value === 'overdue' ? incomingOverdueCount : filter.value === 'planned' ? incomingPlannedCount : 0}
            onClick={() => setStatusFilter(filter.value)}
          >
            {shortenBannerChipLabel(t(filter.labelKey, filter.fallback))}
          </ScopeChipButton>
        ))}
        <OverdueOnlyCheckbox checked={overdueOnly} onChange={setOverdueOnly} />
        {showKindFilters ? (
          <>
            <span className="scope-chip-divider" aria-hidden="true">|</span>
            {KIND_FILTERS.map(filter => (
              <button
                key={filter.value}
                type="button"
                className={`scope-chip scope-chip--${filter.value}${filter.value === currentKindFilter ? ' active' : ''}`}
                onClick={() => setKindFilter(filter.value)}
              >
                {t(filter.labelKey, filter.fallback)}
              </button>
            ))}
          </>
        ) : null}
        <ClearPieFilterLink hasColumnFilters={hasActiveIncomingColumnFilters} onClearColumnFilters={clearIncomingFilters} />
      </nav>

      {error ? <div className="error">{error}</div> : null}

      {loading ? (
        <div className="loading">{t('common.loading')}</div>
      ) : (
        <section className="section-card desktop-page-fill">
          <div className="table-wrap desktop-panel-scroll">
            <table className={`data-table jobs-table data-table--zebra my-requests-table incoming-requests-table${hideIncomingGridMutations ? ' incoming-requests-table--details-only' : ''}${currentStatusFilter === 'approved' ? ' incoming-requests-table--approved' : ''}`}>
              <colgroup>
                <col className="grid-col-row-no" />
                <col className="grid-col-request-no" />
                <col className="grid-col-date" />
                <col className="grid-col-location-creator" />
                <col className="grid-col-title" />
                {showTaskOwnerColumn && <col className="grid-col-task-owner" />}
                {showIncomingStatusColumn && <col className="grid-col-status" />}
                {currentStatusFilter !== 'cancelled' && currentStatusFilter !== 'completed' && currentStatusFilter !== 'approved' && <col className="grid-col-due" />}
                {currentStatusFilter === 'approved' && <col className="grid-col-status-date" />}
                {currentStatusFilter === 'completed' && <col className="grid-col-status-date incoming-completed-at-col" />}
                {currentStatusFilter === 'cancelled' && <col className="grid-col-status-date" />}
                <col className="grid-col-actions" />
              </colgroup>
              <thead>
                <tr>
                  <th className="w-10 text-center">{t('common.rowNo', 'Sıra')}</th>
                  <FilterableTh filterKey="displayNumber" filterValue={incomingFilters['displayNumber'] ?? ''} onFilter={setIncomingFilter} sortKey="displayNumber" currentSortKey={incomingSortKey} sortDir={incomingSortDir} onSort={toggleIncomingSort}>{t('incomingRequests.columns.requestNo', 'Talep No')}</FilterableTh>
                  <FilterableTh filterKey="createdAtUtc" filterValue={incomingFilters['createdAtUtc'] ?? ''} onFilter={setIncomingFilter} sortKey="createdAtUtc" currentSortKey={incomingSortKey} sortDir={incomingSortDir} onSort={toggleIncomingSort}>{t('incomingRequests.columns.requestDate', 'Talep Tarihi')}</FilterableTh>
                  <FilterableTh filterKey="createdBy" filterValue={incomingFilters['createdBy'] ?? ''} onFilter={setIncomingFilter} sortKey="createdBy" currentSortKey={incomingSortKey} sortDir={incomingSortDir} onSort={toggleIncomingSort}><span className="leading-tight">{t('incomingRequests.columns.requestLocation', 'Talep Yeri')}<br />{t('incomingRequests.columns.creator', 'Oluşturan')}</span></FilterableTh>
                  <FilterableTh filterKey="title" filterValue={incomingFilters['title'] ?? ''} onFilter={setIncomingFilter} sortKey="title" currentSortKey={incomingSortKey} sortDir={incomingSortDir} onSort={toggleIncomingSort}>{t('jobs.columns.title', 'Başlık')}</FilterableTh>
                  {showTaskOwnerColumn && (
                    <FilterableTh filterKey="taskOwnerDisplayName" filterValue={incomingFilters['taskOwnerDisplayName'] ?? ''} onFilter={setIncomingFilter} sortKey="taskOwnerDisplayName" currentSortKey={incomingSortKey} sortDir={incomingSortDir} onSort={toggleIncomingSort}>
                      {currentStatusFilter === 'in-progress'
                        ? t('tasks.columns.assignee', 'Görevi Yapan')
                        : t('tasks.columns.owner', 'Görev Sahibi')}
                    </FilterableTh>
                  )}
                  {showIncomingStatusColumn && <FilterableTh filterKey="status" filterValue={incomingFilters['status'] ?? ''} onFilter={setIncomingFilter} sortKey="status" currentSortKey={incomingSortKey} sortDir={incomingSortDir} onSort={toggleIncomingSort}>{t('jobs.columns.status', 'Durum')}</FilterableTh>}
                  {currentStatusFilter !== 'cancelled' && currentStatusFilter !== 'completed' && currentStatusFilter !== 'approved' && <FilterableTh filterKey="dueDateUtc" filterValue={incomingFilters['dueDateUtc'] ?? ''} onFilter={setIncomingFilter} sortKey="dueDateUtc" currentSortKey={incomingSortKey} sortDir={incomingSortDir} onSort={toggleIncomingSort}>{t('jobs.columns.dueDate', 'Son Tarih')}</FilterableTh>}
                  {currentStatusFilter === 'approved' && <FilterableTh filterKey="approvedAtUtc" filterValue={incomingFilters['approvedAtUtc'] ?? ''} onFilter={setIncomingFilter} sortKey="approvedAtUtc" currentSortKey={incomingSortKey} sortDir={incomingSortDir} onSort={toggleIncomingSort}>{t('incomingRequests.columns.approvedAt', 'Onay Tarihi')}</FilterableTh>}
                  {currentStatusFilter === 'completed' && <FilterableTh filterKey="completedAtUtc" filterValue={incomingFilters['completedAtUtc'] ?? ''} onFilter={setIncomingFilter} sortKey="completedAtUtc" currentSortKey={incomingSortKey} sortDir={incomingSortDir} onSort={toggleIncomingSort} className="incoming-completed-at-th">{t('incomingRequests.columns.completedAt', 'Tamamlanma Tarihi')}</FilterableTh>}
                  {currentStatusFilter === 'cancelled' && <FilterableTh filterKey="updatedAtUtc" filterValue={incomingFilters['updatedAtUtc'] ?? ''} onFilter={setIncomingFilter} sortKey="updatedAtUtc" currentSortKey={incomingSortKey} sortDir={incomingSortDir} onSort={toggleIncomingSort}>{t('incomingRequests.columns.cancelledAt', 'İptal Tarihi')}</FilterableTh>}
                  <th>{t('jobs.columns.actions', 'İşlemler')}</th>
                </tr>
              </thead>
              <tbody>
                {pagedRows.length === 0 && (
                  <TableEmptyStateRows
                    columnCount={incomingTableColumnCount}
                    message={t('incomingRequests.empty', 'Birime gelen talep bulunmuyor.')}
                  />
                )}
                {pagedRows.map((row, index) => {
                  const isReporterRow = isReporterCreated(row.createdByRoleCode)
                  const reporterNumberClass = isReporterRow && hasConcreteNumberDisplay(row.displayNumber)
                    ? reporterGridValueClass(true)
                    : ''
                  // Ek süre işaretleri: aktifte Son Tarih, tamamlanmışta Tamamlanma Tarihi, iptalde
                  // İptal Tarihi, Tümü görünümünde terminal satırda Durum altında (cards #1385/#1388).
                  const isTerminalRow = row.status === 'Completed' || row.status === 'Cancelled' || row.status === 'Rejected'
                  const rowExtraTimeMarkers = (
                    <GridExtraTimeMarkers
                      hasPending={row.hasPendingExtraTimeRequest}
                      lastDecision={row.lastExtraTimeRequestDecision}
                    />
                  )
                  return (
                  <tr key={`${row.kind}-${row.id}`}>

                    <td className="text-center text-xs font-bold text-slate-400 tabular-nums">{(incomingPage - 1) * incomingPageSize + index + 1}</td>
                    <td className={`table-number-cell font-mono text-xs text-slate-500${row.forwardReason ? ' table-number-cell--forwarded' : ''}`}>
                      <div className="table-number-cell__value flex w-full flex-col items-center justify-center gap-0.5 text-center">
                        <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
                          {row.sourceChannel ? <ChannelIcon channel={row.sourceChannel} className="size-3.5 shrink-0" /> : null}
                          <span className={reporterNumberClass}>{row.displayNumber}</span>
                        </span>
                        {/* Yönlendirilen talepte rozet Talep No alt satırında (cards #1406/#1412/#3632). */}
                        {row.forwardReason ? (
                          <ForwardedRequestBadge jobId={row.jobId} />
                        ) : null}
                      </div>
                      {shouldShowGridPrioritySubline(row.priority) ? (
                        <div className={`table-number-cell__priority font-sans font-bold ${getPriorityColorClass(row.priority)}`}>Öncelik:{getPriorityLabel(t, row.priority)}</div>
                      ) : null}
                    </td>
                    <td>
                      <DateCell value={row.createdAtUtc} locale={locale} highlight={isReporterRow && Boolean(row.createdAtUtc)} />
                      {/* Onay Bekleyen filtresinde bugün gelen talepler için yanıp sönen yeşil "Yeni" rozeti (card 607). */}
                      {currentStatusFilter === 'pending-approval' && isCreatedToday(row.createdAtUtc) && (
                        <div className="task-new-badge">{t('tasks.badges.new', 'Yeni')}</div>
                      )}
                    </td>
                    <td>
                      {(() => {
                        const currentDeptId = activeDeptId ?? user?.departmentId ?? null
                        const me = users.find(u => u.userId === user?.userId)
                        const activeDeptName = me?.departments?.find(d => d.departmentId === currentDeptId)?.name
                          ?? me?.departments?.find(d => d.isPrimary)?.name
                          ?? user?.departmentName
                          ?? null
                        const isOwnDepartment = Boolean(
                          (currentDeptId && row.departmentId && row.departmentId === currentDeptId)
                          || (
                            row.departmentName
                            && activeDeptName
                            && row.departmentName.trim().toLocaleLowerCase('tr') === activeDeptName.trim().toLocaleLowerCase('tr')
                          ),
                        )
                        // Kendi birimi hariç Talep Yeri yeşil çerçeve (#r520 / #1998).
                        if (!isOwnDepartment && row.departmentName) {
                          return (
                            <FramedDepartmentStack
                              departmentName={row.departmentName}
                              secondary={row.createdBy}
                              align="center"
                            />
                          )
                        }
                        return (
                          <ReporterDepartmentCell
                            departmentName={row.departmentName}
                            creatorName={row.createdBy}
                            isReporter={isReporterCreated(row.createdByRoleCode)}
                          />
                        )
                      })()}
                    </td>
                    <td className="font-semibold"><TruncatedText text={row.title} className={`cell-title ${isReporterRow ? 'text-[#f97316]' : ''}`} /></td>
                    {showTaskOwnerColumn && (
                      <td className={currentStatusFilter === 'completed' ? 'incoming-completed-owner-cell' : undefined}>
                        <span className={`grid-stack-secondary font-semibold${currentStatusFilter === 'completed' ? ' incoming-completed-owner-value' : currentStatusFilter === 'in-progress' ? ' incoming-in-progress-owner-value' : ''}`}>
                          <EmptyCell value={row.taskOwnerDisplayName} />
                        </span>
                      </td>
                    )}
                    {showIncomingStatusColumn && (() => {
                      const isAwaitingAssignment = !row.isCitizenRequest && row.statusDomain === 'job'
                        && row.kind === 'external' && row.status === 'Active' && (row.taskCount ?? 0) === 0
                        && !shouldShowJobOverdueLabel(row)
                      const statusDate = isAwaitingAssignment ? null : row.isCitizenRequest
                        ? getCitizenGridStatusDateUtc(row)
                        : getUnitGridStatusDateUtc({ ...row, ownerDecidedAtUtc: row.approvedAtUtc })
                      return (
                        <td>
                          <StatusPill className={getIncomingStatusPillClass(row)}>
                            <GridStatusLabel
                              t={t}
                              label={getIncomingStatusLabel(t, row)}
                              channel={row.isCitizenRequest ? row.sourceChannel : null}
                              overdueSubline={
                                (row.statusDomain === 'job' && isOpenPlannedJob(row) && shouldShowJobOverdueLabel(row))
                                || (row.isCitizenRequest && isCitizenProcessingReceivedOverdue({
                                  status: row.status,
                                  dueDateUtc: row.dueDateUtc,
                                  taskCount: row.taskCount ?? 0,
                                }))
                                || isIncomingPendingApprovalOverdue(row)
                              }
                              hideInProgressOverdueSubline={false}
                              footer={statusDate
                                ? (
                                  <span className={`text-[0.68rem] font-bold ${getCitizenGridStatusDateFooterClass(row.status)}`}>
                                    {formatDateTime(statusDate, locale)}
                                  </span>
                                )
                                : undefined}
                            />
                          </StatusPill>
                          {currentStatusFilter === 'all' && isTerminalRow && rowExtraTimeMarkers}
                        </td>
                      )
                    })()}
                    {currentStatusFilter !== 'cancelled' && currentStatusFilter !== 'completed' && currentStatusFilter !== 'approved' && (
                      <td>
                        <DueDatePill value={row.dueDateUtc} completedAtUtc={row.completedAtUtc} locale={locale} highlightReporter={isReporterRow} />
                        {!isTerminalRow && rowExtraTimeMarkers}
                      </td>
                    )}
                    {currentStatusFilter === 'approved' && <td><DateCell value={row.approvedAtUtc} locale={locale} /></td>}
                    {currentStatusFilter === 'completed' && (
                      <td className="incoming-completed-at-cell">
                        <DateCell value={row.completedAtUtc} locale={locale} tone="success" />
                        {rowExtraTimeMarkers}
                      </td>
                    )}
                    {currentStatusFilter === 'cancelled' && (
                      <td>
                        <DateCell value={row.updatedAtUtc} locale={locale} tone="danger" />
                        {rowExtraTimeMarkers}
                      </td>
                    )}
                    <td className="actions-cell">
                      <div className="request-actions">
                        {/* Detaylar — her zaman */}
                        <Button size="sm" variant="secondary" className="inline-flex items-center gap-1.5" onClick={() => setDetailJobId(row.jobId)}>
                          <FileText className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                          {t('jobs.actions.details', 'Detaylar')}
                        </Button>
                        {/* Yapılmakta / Onaylanan: yalnız Detaylar (cards #1695/#1702/#1703). */}
                        {!hideIncomingGridMutations && canApproveRow(row) && row.statusDomain === 'job' && row.status === 'PendingOwnerApproval' && (
                          <Button size="sm" variant="success" className="inline-flex items-center gap-1.5" onClick={() => handleApproveOwner(row.id)}>
                            <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t('jobs.actions.approveOwner', 'Onayla')}
                          </Button>
                        )}
                        {!hideIncomingGridMutations && canApproveRow(row) && row.statusDomain === 'job' && row.pendingTargetApprovalDepartmentId && (
                          <Button size="sm" variant="success" className="inline-flex items-center gap-1.5" onClick={() => handleApproveTarget(row.id, row.pendingTargetApprovalDepartmentId!)}>
                            <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t('jobs.actions.approveOwner', 'Onayla')}
                          </Button>
                        )}
                        {!hideIncomingGridMutations && canApproveRow(row) && row.statusDomain === 'job' && row.assignTargetDepartmentId && (
                          <Button size="sm" variant="success" className="inline-flex items-center gap-1.5" onClick={() => handleAssignStaff(row.id)}>
                            <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t('jobs.actions.approveOwner', 'Onayla')}
                          </Button>
                        )}
                        {!hideIncomingGridMutations && canApproveRow(row) && row.statusDomain === 'task' && row.status === 'PendingCloseApproval' && (
                          <Button size="sm" variant="success" className="inline-flex items-center gap-1.5" onClick={() => handleApproveClose(row.id)}>
                            <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t('tasks.actions.approveClose', 'Onayla')}
                          </Button>
                        )}
                        {!hideIncomingGridMutations && shouldShowDisabledApprove(row) && (
                          <DisabledActionButton
                            size="sm"
                            variant="success"
                            className="inline-flex items-center gap-1.5"
                            hoverTitle={t('jobs.actions.approveUnavailable', 'Bu kayıtta onay işlemi yapılamaz')}
                          >
                            <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t('jobs.actions.approveOwner', 'Onayla')}
                          </DisabledActionButton>
                        )}
                        {/* Onaylanan gridde İptal Et yok (card #1702); Yapılmakta'da da yok (#1695). */}
                        {canCancelRow(row) && !hideIncomingGridMutations && (
                          <Button size="sm" variant="destructive" className="inline-flex items-center gap-1.5" onClick={() => openCancelReturn(row)}>
                            <XCircle className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t('jobs.actions.cancel', 'İptal Et')}
                          </Button>
                        )}
                        {!hideIncomingGridMutations && shouldShowDisabledCancel(row) && (
                          <DisabledActionButton
                            size="sm"
                            variant="destructive"
                            className="inline-flex items-center gap-1.5"
                            hoverTitle={t('jobs.actions.cancelUnavailable', 'Bu kayıtta iptal işlemi yapılamaz')}
                          >
                            <XCircle className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t('jobs.actions.cancel', 'İptal Et')}
                          </DisabledActionButton>
                        )}
                      </div>
                    </td>
                  </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <TablePagination
            totalCount={serverPaged ? (serverTotalCount ?? 0) : columnFilteredRows.length}
            pageSize={incomingPageSize}
            currentPage={incomingPage}
            onPageSizeChange={setIncomingPageSize}
            onPageChange={setIncomingPage}
          />
        </section>
      )}
      <ConfirmDialog state={confirmDialog} onClose={() => setConfirmDialog(null)} />
      {cancelModal && createPortal(
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4" role="presentation">
          <section className="form-card page-stack relative w-full max-w-md" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="cancel-incoming-job-dialog-title">
            <button type="button" onClick={() => setCancelModal(null)} aria-label={t('common.close', 'Kapat')} className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600">
              <X className="size-4" />
            </button>
            <h2 id="cancel-incoming-job-dialog-title" className="workflow-note-dialog__title">
              {cancelModal.row.statusDomain === 'task' ? t('tasks.actions.cancelTask', 'Görevi İptal Et') : t('jobs.actions.cancelJob', 'Talebi İptal Et')}
            </h2>
            <p className="helper-copy text-left" style={{ fontSize: '0.85rem' }}>
              {cancelModal.row.statusDomain === 'task' ? (
                t('tasks.actions.cancelHelp', 'Görevi iptal etmek için neden belirtiniz.')
              ) : (
                <>
                  {cancelModal.row.displayNumber ? (
                    <>
                      <span className="font-semibold text-red-600">{cancelModal.row.displayNumber}</span>
                      {' '}
                    </>
                  ) : null}
                  {t('jobs.actions.cancelJobHelp', 'Talebi iptal etmek için neden belirtiniz.')}
                </>
              )}
            </p>
            <label className="job-field">
              {cancelModal.row.isCitizenRequest ? (
                <p className="workflow-note-dialog__help !mt-0 mb-1.5">
                  {t('tasks.actions.completeCitizenApprovalHint', 'Eklediğiniz not vatandaşa gönderilmek üzere yönetici onayına gönderilecektir.')}
                </p>
              ) : null}
              <span className="job-field-label">{t('tasks.actions.cancelReason', 'İptal Nedeni')} <span className="text-[10px] font-normal text-slate-400">(Max 400 karakter)</span> <span className="text-red-500">*</span></span>
              <textarea
                className="field-textarea workflow-note-dialog__textarea"
                rows={3}
                maxLength={400}
                value={cancelModal.reason}
                onChange={e => setCancelModal(m => m ? { ...m, reason: e.target.value } : null)}
                placeholder={t('tasks.actions.cancelReasonPlaceholder', 'İptal nedenini açıklayınız...')}
                autoFocus
              />
            </label>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <div className="inline-actions justify-end">
                <Button type="button" variant="secondary" onClick={() => setCancelModal(null)}>
                  {t('common.dismiss', 'Vazgeç')}
                </Button>
                <Button type="button" variant="destructive" disabled={cancelModal.saving || !cancelModal.reason.trim()} onClick={() => void handleCancelConfirm()}>
                  {cancelModal.saving ? t('common.loading') : t('jobs.actions.cancel', 'İptal Et')}
                </Button>
              </div>
            </div>
          </section>
        </div>,
        document.body,
      )}
      {staffAssignModal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
          role="presentation"
        >
          <div
            className="relative w-full max-w-sm rounded-[var(--radius-2xl)] bg-white p-6 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <button type="button" onClick={() => setStaffAssignModal(null)} aria-label={t('common.close', 'Kapat')} className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600">
              <X className="size-4" />
            </button>
            <h3 className="mb-3 border-b border-slate-200 pb-3 text-base font-bold text-slate-950">
              {t('jobs.actions.approveAndAssign', 'Onayla ve Personel Ata')}
            </h3>
            {staffAssignModal.approvalType === 'owner' && staffAssignModal.requiresProjectConfirmation ? (
              <JobProjectConfirmationPrompt
                t={t}
                name="incoming-project-confirmation"
                decision={staffAssignModal.projectDecision}
                onDecisionChange={value => setStaffAssignModal(prev => prev ? { ...prev, projectDecision: value } : prev)}
              />
            ) : null}
            {(staffAssignModal.approvalType === 'assign' || staffAssignModal.approvalType === 'target') && staffAssignModal.showProjectNotice ? (
              <JobProjectDeclaredNotice t={t} />
            ) : null}
            <p className="mb-4 text-sm text-slate-600">
              {t('jobs.actions.approveAndAssignHelp', 'Görevi atamak istediğiniz personeli seçiniz.')}
            </p>
            {departmentUsers.length === 0 ? (
              <p className="mb-4 text-sm text-slate-400">{t('jobs.actions.noStaffFound', 'Birimde personel bulunamadı.')}</p>
            ) : (
              <div className="mb-4 flex max-h-48 flex-col gap-1 overflow-y-auto">
                {departmentUsers.map(u => (
                  <label key={u.userId} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50">
                    <input
                      type="radio"
                      name="incoming-staff-assign"
                      className="size-4"
                      checked={staffAssignModal.selectedUserIds[0] === u.userId}
                      onChange={() => {
                        setStaffAssignModal(prev => {
                          if (!prev) return prev
                          return { ...prev, selectedUserIds: [u.userId] }
                        })
                      }}
                    />
                    <span className="text-sm text-slate-800">
                      {u.displayName}
                      {staffAssignModal.selfRequestedOwnerUserId === u.userId && (
                        <span className="ml-1 font-semibold text-emerald-700">
                          {t('jobs.actions.selfRequestedOwner', '(Görevi kendisi yapmak istiyor)')}
                        </span>
                      )}
                    </span>
                  </label>
                ))}
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant="success"
                disabled={(staffAssignModal.approvalType === 'owner' && staffAssignModal.requiresProjectConfirmation && staffAssignModal.projectDecision === null)
                  // Personel listesi varsa personel seçilmeden Onayla basılamaz (#6abf9440).
                  || (departmentUsers.length > 0 && staffAssignModal.selectedUserIds.length === 0)}
                onClick={handleStaffAssignConfirm}
              >
                {t('common.approve', 'Onayla')}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setStaffAssignModal(null)}>
                {t('common.cancel', 'Vazgeç')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {detailJobId && (
        <JobsPage
          detailOnly
          notificationJobId={detailJobId}
          detailContextOverride="incoming"
          onNotificationDetailClose={() => setDetailJobId(null)}
          onDetailMutated={() => { void reload() }}
        />
      )}
    </div>
  )
}
