import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { useSortable } from '../hooks/useSortable'
import { FilterableTh } from '../components/ui/FilterableTh'
import { TruncatedText } from '../components/ui/TruncatedText'
import { EmptyCell } from '../components/ui/EmptyCell'
import { useColumnFilters } from '../hooks/useColumnFilters'
import { useWeekendSlaDueDateMin } from '../hooks/useWeekendSlaDueDateMin'
import { useServerPagedGrid } from '../hooks/useServerPagedGrid'
import { useEscapeKey } from '../hooks/useEscapeKey'
import { useNewRecordIdsSound } from '../hooks/useNewRecordIdsSound'
import type React from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { Check, ClipboardList, FileText, Info, MapPin, MessageSquareText, NotebookPen, Paperclip, Printer, Route, Search, Send, PenLine, Undo2, X as XIcon, XCircle } from 'lucide-react'
import { DueDatePill } from '../components/ui/due-date-pill'
import { GridExtraTimeMarkers } from '../components/ui/extra-time-markers'
import { DateCell } from '../components/ui/date-cell'
import { DateTimePicker } from '../components/ui/date-time-picker'
import { ScopeChipDateRange } from '../components/ui/scope-chip-date-range'
import { ClearPieFilterLink } from '../components/ui/ClearPieFilterLink'
import { ScopeChipButton } from '../components/ui/ScopeChipButton'
import { shortenBannerChipLabel } from '../utils/bannerChipLabel'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import { formatInformationNeighborhoods } from '../data/izmir-locations'
import { invalidateJobs, invalidateSocialMessages, invalidateTasks } from '../api/cacheInvalidation'
import { queryKeys } from '../api/queryKeys'
import { getActiveDepartmentId } from '../api/http'
import { AttachmentSection } from '../components/ui/AttachmentSection'
import { AddressDetailFields } from '../components/ui/AddressDetailFields'
import { DetailModalHeaderBrand } from '../components/branding/DetailModalHeaderBrand'
import { Button } from '../components/ui/button'
import { SingleSelectDropdown } from '../components/ui/single-select-dropdown'
import { ConfirmDialog } from '../components/ui/confirm-dialog'
import { emitPageToast } from '../components/ui/pageToast'
import type { ConfirmDialogState } from '../components/ui/confirm-dialog'
import { RichTextContent } from '../components/ui/RichTextContent'
import { RichTextEditor } from '../components/ui/RichTextEditor'
import { StatusPill } from '../components/ui/status-pill'
import { GridStatusLabel } from '../components/ui/GridStatusLabel'
import { useAuth } from '../context/AuthContext'
import type { Department, JobDepartmentInfo, JobDetail, JobListScope, JobSummary, SocialMessage, User } from '../types/platform'
import { formatJobDestinationsWithAssignees, formatJobAssigneeNames, formatRequestApproverDisplay, getJobTargetApproverDisplayName, getRequestApproverDisplayName, hasOwnerUnitManagerApproval, isCancelledCitizenRequestWithoutTasks, shouldShowCitizenMessageApproverField, shouldShowJobStatusActorName, shouldShowRequestApproverField } from '../utils/jobDetails'
import { ExternalDestinationValue } from '../components/jobs/my-request-detail/ExternalDestinationValue'
import { JobProjectConfirmationPrompt, JobProjectDeclaredNotice } from '../components/JobProjectModalSection'
import { JobProjectValue } from '../utils/jobProjectDisplay'
import { formatJobProjectLabel, jobDestinationFieldLabel, shouldShowJobProjectField } from '../utils/jobProjectLabel'
import { formatAuditNotes, getAuditActionLabel, getLocale, getPriorityColorClass, getPriorityLabel, getStatusPillClass, getJobStatusTone, getTaskStatusLabel, getSocialChannelLabel, formatOverdueInProgressStatus, shouldShowGridPrioritySubline } from '../utils/localization'
import { getSelfRequestedOwnerUserId } from '../utils/ownerTaskRequest'
import { getRequestEditPath } from '../utils/requestEditPath'
import {
  isCitizenRequestJob,
  canShowCitizenWhatsAppConversation,
  formatCitizenRequestNumber,
  formatCitizenPhoneDisplay,
  getCitizenGridStatusDateFooterClass,
  getCitizenGridStatusDateUtc,
  getUnitGridStatusDateUtc,
  getCitizenRequestDetailStatusLabel,
  getCitizenRequestStatusLabel,
  getCitizenRequestStatusTone,
  isCitizenProcessingReceivedState,
  isCitizenProcessingReceivedOverdue,
  shouldShowCitizenTargetApprovalDate,
  countOpenWorkTasks,
  requestLocationFieldLabel,
  hasCitizenAddress,
  isEdevletTalepOneri,
} from '../utils/citizenRequests'
import { formatOpenPlannedStatusLabel, isOpenPlannedJob } from '../utils/plannedJob'
import { getExternalUnitOwnerDisplayStatus, getExternalUnitTargetDisplayStatus } from '../utils/externalUnitRequests'
import { formatJobDisplayNumberText } from '../utils/requestNumberText'
import { displayMapsLink, originalGoogleMapsUrl } from '../utils/coordinates'
import { resolveGoogleMapsCoordinatePair } from '../utils/googleMapsReverseGeocode'
import { isAssignableDepartmentUser } from '../utils/userDepartments'
import { isPresidencyLevelDepartment } from '../utils/departments'
import { hasCitizenRequestManagerRole, canCitizenRequestManagerActOnRow } from '../utils/roleAccess'
import { matchesAddressSearch, matchesBannerSearch } from '../utils/bannerSearch'
import { ScopeChipAddressSearch } from '../components/ui/scope-chip-address-search'
import { ChannelIcon } from '../components/ui/channel-icon'
import { buildInterDepartmentForwardFields } from '../components/jobs/interDepartmentForward'
import { getChannelLabelColor } from '../utils/channelColors'
import { WhatsAppConversationModal } from '../components/WhatsAppConversationModal'
import { MyRequestDetailModal } from '../components/jobs/my-request-detail/MyRequestDetailModal'
import { MyRequestSectionHeading } from '../components/jobs/my-request-detail/MyRequestSectionHeading'
import { ManagerNotesReadOnly, ManagerNotesSection } from '../components/jobs/ManagerNotesSection'
import { MyRequestTaskDetailsSection } from '../components/jobs/my-request-detail/MyRequestTaskDetailsSection'
import { StackedFieldLabel, StackedFieldValue } from '../components/jobs/my-request-detail/StackedFieldValue'
import { CitizenAddressPeekButton } from '../components/jobs/my-request-detail/CitizenAddressPeekButton'
import { buildJobProcessSteps, hasRealTargetDecision, isJobRecoveredFromCancellation, wasReopenedViaCitizenMessageApproval } from '../components/jobs/my-request-detail/buildJobProcessSteps'
import { JobProcessTimeline, TimelineDateTimeValue } from '../components/jobs/my-request-detail/JobProcessTimeline'
import { DueDateEditorsHint } from '../components/jobs/my-request-detail/DueDateEditorsHint'
import { isPendingApprovalText } from '../components/jobs/my-request-detail/format'
import { buildMyRequestEditDraft, type MyRequestEditDraft } from '../components/jobs/my-request-detail/myRequestEditDraft'
import { TablePagination } from '../components/ui/table-pagination'
import { DetailModalTitle } from '../utils/detailModalTitle'
import { TableEmptyStateRows } from '../components/ui/table-empty-state-rows'
import { printHtmlDocument } from '../utils/printDocument'
import { isReporterCreated, reporterGridValueClass, hasConcreteNumberDisplay } from '../utils/reporterHighlight'
import { CITIZEN_OUTBOUND_PENDING_VALUE_CLASS, buildCitizenOutboundEditorField, citizenOutboundOrPending, resolveCitizenCancelOutboundDisplay } from '../utils/citizenOutboundDisplay'
import { richTextToPlainText } from '../utils/richText'
import { edevletExtraPhoneFields } from '../components/jobs/my-request-detail/myRequestDetailFields'
import { formatEdevletIncidentAddress, normalizeTitleCaseField, toTitleCaseTr } from '../utils/textNormalization'
import { toDateTimePickerValue, earliestDueDatePickerValue, clampDueDatePickerValue, isJobDueDateOverdue, shouldShowJobOverdueLabel, toLocalDateKey } from '../utils/dateTimePicker'

interface ScopeChipFiltersProps {
  searchText: string
  addressSearch: string
  filterFrom: string
  filterTo: string
  onSearch: (v: string) => void
  onAddressSearch: (v: string) => void
  onFromChange: (v: string) => void
  onToChange: (v: string) => void
}
function ScopeChipFilters({ searchText, addressSearch, filterFrom, filterTo, onSearch, onAddressSearch, onFromChange, onToChange }: ScopeChipFiltersProps) {
  return (
    <div className="scope-chips-filters">
      <ScopeChipAddressSearch value={addressSearch} onChange={onAddressSearch} />
      <div className="scope-chip-search-wrap">
      <Search className="scope-chip-search-icon size-3 shrink-0 text-slate-400" aria-hidden="true" />
        <input
          type="text"
          className="scope-chip-search-input"
          placeholder="Ara..."
          value={searchText}
          onChange={e => onSearch(e.target.value)}
        />
        {searchText && (
        <button type="button" onClick={() => onSearch('')} className="scope-chip-search-clear shrink-0 font-extrabold transition-colors" aria-label="Temizle">
            <XIcon className="size-3.5" strokeWidth={3} />
          </button>
        )}
      </div>
      <ScopeChipDateRange from={filterFrom} to={filterTo} onFromChange={onFromChange} onToChange={onToChange} forceDown />
    </div>
  )
}

const EXTERNAL_SCOPES: { value: JobListScope; labelKey: string }[] = [
  { value: 'department-pool', labelKey: 'jobs.scopes.departmentPool' },
  { value: 'all', labelKey: 'jobs.scopes.all' },
]

type MyRequestsView = 'pending' | 'approved' | 'external-pending' | 'in-progress' | 'overdue' | 'planned' | 'completed' | 'rejected' | 'all'
type RequestFlowFilter = 'internal' | 'external' | 'all'
type DepartmentOutgoingView = 'pending' | 'approved' | 'in-progress' | 'overdue' | 'planned' | 'completed' | 'rejected' | 'all'

const MY_REQUEST_VIEWS: { value: MyRequestsView; labelKey: string }[] = [
  { value: 'external-pending', labelKey: 'jobs.myViews.externalPending' },
  { value: 'in-progress', labelKey: 'jobs.myViews.inProgress' },
  { value: 'overdue', labelKey: 'jobs.myViews.overdue' },
  { value: 'planned', labelKey: 'jobs.myViews.planned' },
  { value: 'pending', labelKey: 'jobs.myViews.pending' },
  { value: 'approved', labelKey: 'jobs.myViews.approved' },
  { value: 'completed', labelKey: 'jobs.myViews.completed' },
  { value: 'rejected', labelKey: 'jobs.myViews.rejected' },
  { value: 'all', labelKey: 'jobs.myViews.all' },
]

const REQUEST_FLOW_FILTERS: { value: RequestFlowFilter; labelKey: string }[] = [
  { value: 'internal', labelKey: 'filters.requestFlow.internal' },
  { value: 'external', labelKey: 'filters.requestFlow.external' },
  { value: 'all', labelKey: 'filters.requestFlow.all' },
]

const DEPARTMENT_OUTGOING_VIEWS: { value: DepartmentOutgoingView; labelKey: string }[] = [
  { value: 'pending', labelKey: 'jobs.outgoingViews.pending' },
  { value: 'approved', labelKey: 'jobs.outgoingViews.approved' },
  { value: 'in-progress', labelKey: 'jobs.outgoingViews.inProgress' },
  { value: 'overdue', labelKey: 'jobs.outgoingViews.overdue' },
  { value: 'planned', labelKey: 'jobs.outgoingViews.planned' },
  { value: 'completed', labelKey: 'jobs.outgoingViews.completed' },
  { value: 'rejected', labelKey: 'jobs.outgoingViews.rejected' },
  { value: 'all', labelKey: 'jobs.outgoingViews.all' },
]

function getScopeChipColorClass(value: string): string {
  if (value === 'pending' || value === 'pending-approval') return 'scope-chip--pending'
  if (value === 'external-pending') return 'scope-chip--external-pending'
  if (value === 'approved') return 'scope-chip--approved'
  if (value === 'in-progress') return 'scope-chip--in-progress'
  if (value === 'overdue') return 'scope-chip--overdue'
  if (value === 'planned') return 'scope-chip--planned'
  if (value === 'completed') return 'scope-chip--completed'
  if (value === 'rejected') return 'scope-chip--rejected'
  if (value === 'all') return 'scope-chip--all'
  return ''
}

function isPreApprovalStatus(status: string): boolean {
  return status === 'Draft' || status === 'PendingOwnerApproval' || status === 'PendingExternalApproval' || status === 'RevisionRequested'
}

function canOperatorEditPendingExternalJob(
  role: string | undefined,
  job: { requestType: string; sourceType: string; status: string; taskCount?: number; tasks?: unknown[] | null },
): boolean {
  if (role !== 'Operator') return false
  if (job.requestType !== 'ExternalUnit') return false
  if (job.sourceType !== 'SocialMessage' && job.sourceType !== 'CitizenRequest' && job.sourceType !== 'EDevlet') return false
  const taskCount = job.taskCount ?? job.tasks?.length ?? 0
  return job.status === 'PendingExternalApproval'
    || (job.status === 'Active' && taskCount === 0)
}

function isClosedJobStatus(status: string): boolean {
  return status === 'Completed' || status === 'Cancelled' || status === 'Rejected' || status === 'RevisionRequested'
}

function buildCancelledWithoutTaskInfoRows(
  detail: JobDetail,
  t: TFunction,
  user: { role?: string; additionalRoles?: string[] } | null | undefined,
  showRequestInfoCitizenOutbound: boolean,
): { label: string; value: React.ReactNode; labelClass?: string; valueClass?: string }[] {
  if (!isCancelledCitizenRequestWithoutTasks(detail)) return []
  const cancelledNote = detail.cancelReason?.trim() || '—'
  const outboundDisplay = resolveCitizenCancelOutboundDisplay(detail, cancelledNote)
  const outboundDiffers = Boolean(
    outboundDisplay
    && cancelledNote !== '—'
    && outboundDisplay.localeCompare(cancelledNote, 'tr', { sensitivity: 'accent' }) !== 0,
  )
  const rows: { label: string; value: React.ReactNode; labelClass?: string; valueClass?: string }[] = []
  if (shouldShowCitizenMessageApproverField(user, detail.cancelReason) || detail.cancelReason?.trim()) {
    rows.push({
      label: t('tasks.detail.cancelNote', 'İptal Notu'),
      value: cancelledNote,
      valueClass: 'citizen-terminal-note-value citizen-terminal-note-value--end text-slate-900',
    })
  }
  if (showRequestInfoCitizenOutbound) {
    const outboundField = citizenOutboundOrPending(
      outboundDisplay,
      t('jobs.statusLabel.pendingApproval', 'Onay Bekleyen'),
    )
    rows.push({
      label: t('citizenDirectory.citizenOutboundMessage', 'Vatandaşa Giden Mesaj'),
      labelClass: outboundField.pending ? undefined : 'text-red-600',
      value: outboundField.value,
      valueClass: outboundField.pending
        ? `${CITIZEN_OUTBOUND_PENDING_VALUE_CLASS} citizen-terminal-note-value--end`
        : outboundDiffers
          ? 'citizen-terminal-note-value citizen-terminal-note-value--end text-red-600'
          : 'citizen-terminal-note-value citizen-terminal-note-value--end text-slate-900',
    })
    const editorField = buildCitizenOutboundEditorField(
      detail.citizenOutboundEditorDisplayName,
      t,
      true,
      outboundField.pending,
      detail.citizenOutboundRelayerDisplayName,
    )
    if (editorField) {
      rows.push({
        label: editorField.label,
        value: editorField.value,
        valueClass: 'text-slate-900',
      })
    }
  }
  return rows
}

function isJobOverdue(job: JobSummary): boolean {
  return isJobDueDateOverdue(job)
}

function getJobStatusLabel(t: TFunction, status: string): string {
  return t(`enum.jobStatus.${status}`, { defaultValue: status })
}

function getJobDisplayStatus(
  t: TFunction,
  job: Pick<JobSummary, 'status' | 'dueDateUtc' | 'taskCount' | 'requestType' | 'sourceType' | 'plannedAtUtc'>,
): string {
  if (isOpenPlannedJob(job)) return t('jobs.statusLabel.planned', 'Plana Alındı')
  if (isCitizenRequestJob(job)) {
    return getCitizenRequestStatusLabel(t, job)
  }
  if (job.status === 'Completed') return t('jobs.statusLabel.completed', 'Tamamlanan')
  if (job.status === 'Cancelled') return t('jobs.statusLabel.cancelled', 'İptal')
  if (job.status === 'Rejected') return t('jobs.statusLabel.rejected', 'Reddedildi')
  if (job.status === 'RevisionRequested') return t('jobs.statusLabel.returned', 'İade Edildi')
  if (job.status === 'PendingOwnerApproval' || job.status === 'PendingExternalApproval') {
    return t('jobs.statusLabel.pendingApproval', 'Onay Bekleyen')
  }
  if (shouldShowJobOverdueLabel(job)) {
    return formatOverdueInProgressStatus(t)
  }
  const externalOwnerStatus = getExternalUnitOwnerDisplayStatus(t, job)
  if (externalOwnerStatus) return externalOwnerStatus
  if (job.status === 'Active') return t('jobs.statusLabel.inProgress', 'Yapılmakta')
  return t('jobs.statusLabel.pending', 'Bekleyen')
}


function getJobGridStatusPillClass(
  job: Pick<JobSummary, 'status' | 'dueDateUtc' | 'taskCount' | 'requestType' | 'sourceType' | 'plannedAtUtc'>,
): string {
  if (isOpenPlannedJob(job)) return getStatusPillClass('planned')
  if (isCitizenRequestJob(job)) {
    return getStatusPillClass(getCitizenRequestStatusTone(job))
  }
  return getStatusPillClass(getJobStatusTone(job))
}

function getDepartmentRoleTone(role: string) {
  if (role === 'Owner') return 'info' as const
  if (role === 'Target') return 'success' as const
  return 'neutral' as const
}

function sortJobDepartments(departments: JobDepartmentInfo[]) {
  const order: Record<string, number> = { Owner: 0, Target: 1, Coordinating: 2 }
  return [...departments].sort((a, b) => (order[a.role] ?? 9) - (order[b.role] ?? 9))
}

function getTargetJobDepartments(job: JobSummary) {
  return sortJobDepartments(job.departments ?? []).filter(department => department.role === 'Target' || department.role === 'Coordinating')
}

function formatDateTime(value: string | null, locale: string) {
  if (!value) return locale.startsWith('tr') ? 'Belirsiz' : 'Unspecified'
  return new Date(value).toLocaleString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Talebin oluşturulma günü = bugün mü? (Taleplerim / Birime Giden "Yeni" rozeti,
// card #1668 — Birime Gelen Onay Bekleyen #607 ile aynı mantık).
function isCreatedToday(value: string | null | undefined): boolean {
  if (!value) return false
  const created = new Date(value)
  if (Number.isNaN(created.getTime())) return false
  const now = new Date()
  return created.getFullYear() === now.getFullYear()
    && created.getMonth() === now.getMonth()
    && created.getDate() === now.getDate()
}

function formatDueDateTime(value: string | null, locale: string) {
  if (!value) return locale.startsWith('tr') ? 'Onay Bekleyen' : 'Pending Approval'
  return formatDateTime(value, locale)
}

function formatApprovalDateText(value: string, approverName: string | null | undefined) {
  return approverName ? `${value} (${approverName})` : value
}

function formatJobDisplayNumber(job: Pick<JobSummary, 'requestType' | 'sourceType' | 'jobNumber' | 'jobNumberYear' | 'citizenRequestNumber' | 'citizenRequestNumberYear'>): string {
  // Vatandaş talepleri her zaman VT- ile gösterilir; T-{jobNumber}'a dönüşemez (card #1077).
  if (isCitizenRequestJob(job)) {
    const year = job.citizenRequestNumberYear ?? job.jobNumberYear ?? new Date().getFullYear()
    return job.citizenRequestNumber != null
      ? `VT-${year}-${job.citizenRequestNumber}`
      : `VT-${year}-Onay Bekleyen`
  }
  if (job.jobNumber != null && job.jobNumberYear != null) {
    return `T-${job.jobNumberYear}-${job.jobNumber}`
  }
  const year = job.jobNumberYear ?? new Date().getFullYear()
  return `T-${year}-Onay Bekleyen`
}

const FORWARD_NOTE_MAX_LENGTH = 400
const RETURN_TO_OPERATOR_REASON_MAX_LENGTH = 400
const CANCEL_JOB_REASON_MAX_LENGTH = 400

const JOB_SEARCH_COLUMN_KEYS = [
  'jobNumber',
  'title',
  'status',
  'priority',
  'destinationText',
  'ownerDepartmentName',
  'assignedUserDisplayName',
  'createdByDisplayName',
  'cancelReturnStatus',
] as const

function escHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function stripHtmlTags(value: string | null | undefined) {
  if (!value) return ''
  const parser = new DOMParser()
  const parsed = parser.parseFromString(value, 'text/html')
  return (parsed.body.innerText || parsed.body.textContent || '').replace(/\u00a0/g, ' ').trim()
}

function buildPrintJobStatusLabel(
  detail: JobDetail,
  t: TFunction,
  options?: { incomingTargetView?: boolean },
): string {
  let status: string
  if (isCitizenRequestJob(detail)) {
    status = getCitizenRequestStatusLabel(t, detail)
  } else if (options?.incomingTargetView) {
    status = getExternalUnitTargetDisplayStatus(t, detail)
      ?? (detail.status === 'Active' && detail.tasks.length === 0
        ? t('jobs.statusLabel.pendingApproval', 'Onay Bekleyen')
        : detail.status === 'Active'
          ? 'Yapılmakta'
          : detail.status === 'Completed'
            ? 'Tamamlanan'
            : getJobStatusLabel(t, detail.status))
  } else {
    status = getExternalUnitOwnerDisplayStatus(t, detail)
      ?? (detail.status === 'Active'
        ? t('jobs.statusLabel.inProgress', 'Yapılmakta')
        : detail.status === 'Completed'
          ? 'Tamamlanan'
          : getJobStatusLabel(t, detail.status))
  }
  if (shouldShowJobStatusActorName(detail)) {
    status += ` (${detail.statusActorDisplayName})`
  }
  // İptal/Tamamlama notu Durum satırına gömülmez — ayrı satır (#r467).
  return status
}

function buildPrintTaskDetailSections(detail: JobDetail, locale: string, t: TFunction): string {
  if (detail.tasks.length === 0) {
    return ''
  }

  const taskBlocks = detail.tasks.map((task, index) => {
    const taskLocation = [task.ownerDepartmentName ?? detail.ownerDepartmentName, detail.createdByDisplayName ?? task.createdByDisplayName]
      .filter(Boolean)
      .join(' / ') || '—'
    const taskType = task.jobSourceType === 'Routine'
      ? t('tasks.type.routine', 'Rutin')
      : task.assigningManagerDisplayName
        ? `${t('tasks.type.assigned', 'Atanmış')} (${task.assigningManagerDisplayName})`
        : t('tasks.type.assigned', 'Atanmış')
    const taskNumber = task.taskNumber != null
      ? `G-${task.taskNumberYear ?? new Date().getFullYear()}-${task.taskNumber}`
      : '—'
    const owner = task.assignedUserDisplayName ?? task.ownerDisplayName ?? task.assignedDepartmentName ?? '—'
    const statusText = getTaskStatusLabel(t, task.currentStatus)

    const rows: Array<[string, string]> = [
      [t('tasks.columns.taskNo', 'Görev No'), taskNumber],
      [t('tasks.columns.title', 'Görev Başlığı'), task.title],
      [requestLocationFieldLabel(detail, t), taskLocation],
      [t('tasks.columns.owner', 'Görev Sahibi'), owner],
      [t('tasks.columns.taskType', 'Görev Tipi'), taskType],
      [t('tasks.columns.priority', 'Öncelik'), getPriorityLabel(t, task.priority)],
      [t('tasks.columns.status', 'Durum'), statusText],
      ...((task.currentStatus === 'Cancelled' || task.currentStatus === 'Rejected') && task.revisionReason
        ? [[t('tasks.detail.cancelNote', 'İptal Notu'), task.revisionReason] as [string, string]]
        : []),
      ...(task.currentStatus === 'Completed' && task.notes
        ? [[t('tasks.actions.completionNote', 'Tamamlama Notu'), richTextToPlainText(task.notes)] as [string, string]]
        : []),
      [t('tasks.columns.taskDate', 'Görev Tarihi'), formatDateTime(task.createdAtUtc ?? null, locale)],
    ]
    if (task.currentStatus === 'Completed') {
      rows.push([t('tasks.columns.completedAt', 'Tamamlanma Tarihi'), formatDateTime(task.completedAtUtc ?? null, locale)])
    } else if (task.currentStatus === 'Cancelled') {
      rows.push([t('tasks.columns.cancelledAt', 'İptal Tarihi'), formatDateTime(task.updatedAtUtc ?? null, locale)])
    }
    rows.push([t('tasks.columns.dueDate', 'Son Tarih'), formatDueDateTime(task.dueDateUtc, locale)])

    const tableRows = rows
      .map(([label, value]) => `<tr><th>${escHtml(label)}</th><td>${escHtml(value)}</td></tr>`)
      .join('')
    const separator = index > 0 ? 'margin-top:1.25rem;padding-top:1.25rem;border-top:1px dashed #cbd5e1' : ''
    const taskAttachItems = (task.attachments ?? []).map(a => {
      const name = a.fileName ?? ''
      const dot = name.lastIndexOf('.')
      const display = dot > 0 ? `${name.slice(0, dot)}${name.slice(dot).toLowerCase()}` : name
      return `<li>${escHtml(display)}</li>`
    }).join('')
    const taskAttachBlock = taskAttachItems
      ? `<div class="subsection-title">Görev Ekleri</div><ul style="font-size:11px;margin:4px 0;padding-left:1.2rem">${taskAttachItems}</ul>`
      : ''

    return `<div style="${separator}">
      <table><tbody>${tableRows}</tbody></table>
      ${taskAttachBlock}
    </div>`
  }).join('')

  return `<div class="section">
    <div class="section-title">${escHtml(t('tasks.detail.relatedTitle', 'İlgili Görev Detayları'))}</div>
    ${taskBlocks}
  </div>`
}

/** Vatandaş Talepleri / dizin nested detay yazdırma — aynı tasarım (#r462). */
// eslint-disable-next-line react-refresh/only-export-components -- shared print helper used by CitizenDirectoryPage
export function printJobDetail(
  detail: JobDetail,
  locale: string,
  t: TFunction,
  options?: {
    incomingTargetView?: boolean
    myRequestView?: boolean
    /** Sosyal mesaj Talep Etiketi; doluysa Durum sonrası yazdırılır (#2189). */
    requestLabel?: string | null
    /** Vatandaş talebi yazdırmada Talep Kanalı (#2524). */
    sourceChannel?: string | null
  },
) {
  const fd = (d: string | null | undefined) => formatDateTime(d ?? null, locale)
  // Vatandaş talebi yazdırmada VT-…; Proje mi satırı yok (#r465).
  const jobDisplayNumber = formatJobDisplayNumber(detail)
  const isCitizenPrint = isCitizenRequestJob(detail)
  const ownerApprovalDate = detail.departments.find(department => department.role === 'Owner')?.decidedAtUtc ?? null
  const targetApprovalDate = detail.departments.find(department => department.role === 'Target')?.decidedAtUtc ?? null
  const ownerDepartment = detail.departments.find(department => department.role === 'Owner')
  const requestDetailRows: Array<[string, string]> = [
    ['Talep No', jobDisplayNumber],
    // Vatandaş yazdırmada Talep No sonrası ad/telefon (#r471).
    ...(isCitizenPrint
      ? [
          ['Vatandaş Adı / Telefon No', [detail.citizenName, formatCitizenPhoneDisplay(detail.citizenPhone)].filter(Boolean).join(' / ') || '—'] as [string, string],
          ...(options?.sourceChannel
            ? [['Talep Kanalı', getSocialChannelLabel(t, options.sourceChannel)] as [string, string]]
            : []),
        ]
      : []),
    ['Talep Başlığı', detail.title],
    [requestLocationFieldLabel(detail, t), [detail.ownerDepartmentName, detail.createdByDisplayName].filter(Boolean).join(' / ') || '—'],
    [jobDestinationFieldLabel(detail, t, { includeAssignee: Boolean(options?.myRequestView) }), options?.myRequestView
      ? formatJobDestinationsWithAssignees(detail)
      : formatJobDestinationsWithAssignees(detail, false, false)],
    ...(detail.plannedByDisplayName?.trim()
      ? [['Plana Alan', detail.plannedByDisplayName.trim()] as [string, string]]
      : []),
    ...(options?.myRequestView || !shouldShowRequestApproverField(detail)
      ? []
      : [[
          hasOwnerUnitManagerApproval(detail) ? 'Talep Eden Birim Yönetici Onayı' : 'Talebi Onaylayan',
          formatRequestApproverDisplay(detail) ?? '—',
        ] as [string, string]]),
    ...(!isCitizenPrint && hasRealTargetDecision(detail)
      ? [['Hedef Birim Yönetici Onayı', getJobTargetApproverDisplayName(detail) ?? '—'] as [string, string]]
      : []),
    ...(isCitizenPrint || !shouldShowJobProjectField(detail) ? [] : [['Proje mi', formatJobProjectLabel(detail, t)] as [string, string]]),
    ['Öncelik', getPriorityLabel(t, detail.priority)],
    ['Durum', buildPrintJobStatusLabel(detail, t, options)],
    // Detayda Talep Etiketi varsa yazdırmada Durum sonrası (#2189).
    ...(options?.requestLabel?.trim()
      ? [['Talep Etiketi', options.requestLabel.trim()] as [string, string]]
      : []),
    ...((detail.status === 'Cancelled' || detail.status === 'Rejected') && detail.cancelReason
      ? [['İptal Notu', detail.cancelReason] as [string, string]]
      : []),
    ...(detail.status === 'Completed' && detail.completionNote
      ? [['Tamamlama Notu', richTextToPlainText(detail.completionNote)] as [string, string]]
      : []),
    ['Talep Tarihi', fd(detail.createdAtUtc)],
    ...(isCitizenPrint ? [] : [['Talebin Birim Yöneticisi Onay Tarihi', formatApprovalDateText(formatDueDateTime(ownerApprovalDate, locale), ownerDepartment?.approvedByDisplayName)] as [string, string]]),
    ...(shouldShowCitizenTargetApprovalDate(detail)
      ? [['Hedef Birim Yöneticisi Onay Tarihi', formatApprovalDateText(formatDueDateTime(targetApprovalDate, locale), getJobTargetApproverDisplayName(detail))] as [string, string]]
      : []),
    ...(detail.status === 'Completed'
      ? [['Tamamlanma Tarihi', fd(detail.completedAtUtc)] as [string, string]]
      : detail.status === 'Cancelled'
        ? [['İptal Tarihi', fd(detail.updatedAtUtc ?? null)] as [string, string]]
        : []),
    // Boş son tarih yazdırmada "Belirsiz" değil "Onay Bekleyen" (#r467).
    ['Son Tarih Bilgisi', formatDueDateTime(detail.dueDateUtc, locale)],
  ]
  const requestDetailTable = requestDetailRows
    .map(([label, value]) => `<tr><th>${escHtml(label)}</th><td>${escHtml(value)}</td></tr>`)
    .join('')
  const addressFields: Array<[string, string | null | undefined]> = [
    ['Mahalle', detail.neighborhood],
    ['Cadde / Sokak', detail.street],
    ['No', detail.streetNo],
    ['Adres Tarifi', detail.openAddress],
  ]
  const addressRows = addressFields
    .map(([label, value]) => `<tr><th>${escHtml(label)}</th><td>${escHtml(value?.trim() || '—')}</td></tr>`)
    .join('')
  const managerNote = detail.managerNote?.trim()
  const description = stripHtmlTags(detail.description)
  const taskDetailSections = buildPrintTaskDetailSections(detail, locale, t)
  const attachItems = (detail.attachments ?? []).map(a => {
    const name = a.fileName ?? ''
    const dot = name.lastIndexOf('.')
    const display = dot > 0 ? `${name.slice(0, dot)}${name.slice(dot).toLowerCase()}` : name
    return `<li>${escHtml(display)}</li>`
  }).join('')
  printHtmlDocument(`<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"><title>${escHtml(jobDisplayNumber)}</title><style>
    @page{margin:0}
    body{font-family:Arial,sans-serif;font-size:12px;color:#111;padding:2rem;margin:0}
    h1{font-size:18px;margin:4px 0 8px}
    .kicker{font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#666}
    .meta{font-size:11px;color:#444;margin-bottom:1rem;line-height:1.7}
    .section{margin-top:1.5rem}
    .section-title{font-size:11px;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid #9ca3af;padding-bottom:3px;margin-bottom:8px;color:#333}
    .subsection-title{font-size:11px;font-weight:bold;color:#475569;margin:10px 0 6px}
    table{width:100%;border-collapse:collapse;font-size:11px}
    th,td{border:1px solid #9ca3af;padding:4px 8px;text-align:left}
    th{width:34%}
    th{background:#f0f0f0;font-weight:bold}
    .desc{border:1px solid #9ca3af;padding:8px;border-radius:3px;background:#fafafa;font-size:11px;line-height:1.6}
    .footer{margin-top:2rem;font-size:10px;color:#aaa}
    .page-number{display:none}
    @media print{body{padding:1.5cm}.page-number{display:block;position:fixed;bottom:0.6cm;right:1.5cm;font-size:10px;color:#444}}
  </style></head><body>
  <div class="section">
    <div class="section-title">Talep Detayları</div>
    <table><tbody>${requestDetailTable}</tbody></table>
  </div>
  <div class="section">
    <div class="section-title">Açıklama</div>
    <div class="desc">${description ? escHtml(description).replace(/\n/g, '<br/>') : '<em>Açıklama yok</em>'}</div>
  </div>
  <div class="section">
    <div class="section-title">Adres Bilgileri</div>
    <table><tbody>${addressRows}</tbody></table>
  </div>
  ${managerNote ? `<div class="section">
    <div class="section-title">Yönetici Notu</div>
    <div class="desc">${escHtml(managerNote).replace(/\n/g, '<br/>')}</div>
  </div>` : ''}
  ${attachItems ? `<div class="section">
    <div class="section-title">Talep Ekleri</div>
    <ul style="font-size:11px;margin:4px 0;padding-left:1.2rem">${attachItems}</ul>
  </div>` : ''}
  ${taskDetailSections}
  <div class="footer">Yazdırma tarihi: ${new Date().toLocaleString(locale)}</div>
  <div class="page-number">1 / 1</div>
  </body></html>`)
}

function getMyRequestsView(value: string | null, isManager: boolean, isReporter: boolean): MyRequestsView {
  if (value === 'returned') return 'rejected'
  if (isManager) {
    // Yöneticiler Taleplerim ekranına girdiğinde varsayılan olarak hedef birim onayı bekleyen
    // birim dışı talepleri görür; personel atanınca kayıt Yapılmakta Olan'a geçer.
    if (value === 'in-progress' || value === 'overdue' || value === 'planned' || value === 'completed' || value === 'rejected' || value === 'all') return value
    return 'external-pending'
  }
  if (isReporter) {
    return value === 'in-progress' || value === 'overdue' || value === 'planned' || value === 'completed' || value === 'rejected' || value === 'all' ? value : 'pending'
  }
  return value === 'approved' || value === 'overdue' || value === 'planned' || value === 'completed' || value === 'rejected' || value === 'all' ? value : 'pending'
}

function getRequestFlowFilter(value: string | null): RequestFlowFilter {
  return value === 'internal' || value === 'external' ? value : 'all'
}

function getDepartmentOutgoingView(value: string | null): DepartmentOutgoingView {
  return value === 'approved' || value === 'in-progress' || value === 'overdue' || value === 'planned' || value === 'completed' || value === 'rejected' || value === 'all'
    ? value
    : 'pending'
}

function matchesRequestFlow(requestType: JobSummary['requestType'], filter: RequestFlowFilter): boolean {
  if (filter === 'internal') return requestType === 'InternalUnit'
  if (filter === 'external') return requestType === 'ExternalUnit'
  return requestType === 'InternalUnit' || requestType === 'ExternalUnit'
}

function filterMyRequests(jobs: JobSummary[], view: MyRequestsView, isReporter = false, isManager = false): JobSummary[] {
  if (view === 'all') return jobs
  if (view === 'planned') return jobs.filter(job => isOpenPlannedJob(job))
  if (view === 'overdue') return jobs.filter(job => !isClosedJobStatus(job.status) && isJobOverdue(job))

  if (view === 'external-pending') {
    // Talep, oluşturan birimde onaylandıktan sonra hedef birim yöneticisinde "Birime Gelen →
    // Onay Bekleyen" durumundayken burada görünür: ya hedef birim onayı bekliyor
    // (PendingExternalApproval) ya da hedef birimin havuzunda personel ataması bekliyor
    // (Active, henüz görev yok). Talep sahibinin aktif birimi hedef değil (sahip) olduğundan
    // hedef-birim eşleşmesi aranmaz (card 459).
    return jobs.filter(job =>
      job.requestType === 'ExternalUnit'
      && (job.status === 'PendingExternalApproval' || (job.status === 'Active' && job.taskCount === 0))
      && !isOpenPlannedJob(job)
      && !isJobOverdue(job))
  }

  if (view === 'pending') {
    // Üst Düzey Yönetici: oluşturulmuş ama henüz personel atanmamış (görev yok) talepler bekliyor sayılır.
    return jobs.filter(job =>
      (job.status === 'Draft' || job.status === 'PendingOwnerApproval' ||
      job.status === 'PendingExternalApproval' || (isReporter && job.status === 'Active' && job.taskCount === 0))
      && !isOpenPlannedJob(job)
      && !isJobOverdue(job))
  }

  if (view === 'approved') {
    return jobs.filter(job => job.status === 'Active' && !isOpenPlannedJob(job) && !isJobOverdue(job))
  }

  if (view === 'in-progress') {
    // Yönetici/üst düzey yönetici: hedef birim yöneticisi personel atayıp görev oluşturunca
    // "Yapılmakta Olan"a düşer.
    if (isManager) {
      // Taleplerim → "Yapılmakta Olan Taleplerim" ve Birimden Giden → "Yapılmakta Olan" aynı ölçüt:
      // Aktif + görev oluşmuş. Yönetici kendi birim dışı talebinde aktif birim sahip (hedef değil)
      // olduğundan hedef-birim eşleşmesi aranmaz (card 6a39867b).
      return jobs.filter(job =>
        job.status === 'Active'
        && job.taskCount > 0
        && !isOpenPlannedJob(job)
        && !isJobOverdue(job))
    }
    if (isReporter) {
      return jobs.filter(job => job.status === 'Active' && job.taskCount > 0 && !isOpenPlannedJob(job) && !isJobOverdue(job))
    }
    // Yönetici/sorumlu: bekleyen (onay) + onaylanmış (aktif) talepler birlikte.
    return jobs.filter(job =>
      (job.status === 'Draft' || job.status === 'PendingOwnerApproval' ||
      job.status === 'PendingExternalApproval' || job.status === 'Active')
      && !isOpenPlannedJob(job)
      && !isJobOverdue(job))
  }

  if (view === 'completed') {
    return jobs.filter(job => job.status === 'Completed')
  }

  return jobs.filter(job => job.status === 'Rejected' || job.status === 'Cancelled' || job.status === 'RevisionRequested')
}

function isSameOwnerAndTargetDepartment(job: JobSummary): boolean {
  if (job.requestType === 'InternalUnit') return true
  const targets = (job.departments ?? []).filter(department => department.role === 'Target')
  if (targets.length === 0) return false
  return targets.every(department => department.departmentId === job.ownerDepartmentId)
}

function filterDepartmentOutgoingRequests(jobs: JobSummary[], view: DepartmentOutgoingView): JobSummary[] {
  const outgoing = jobs.filter(job => !isSameOwnerAndTargetDepartment(job))
  if (view === 'all') return outgoing
  if (view === 'planned') return outgoing.filter(job => isOpenPlannedJob(job))
  if (view === 'overdue') return outgoing.filter(job => !isClosedJobStatus(job.status) && isJobOverdue(job))

  if (view === 'pending') {
    return outgoing.filter(job =>
      (job.status === 'PendingOwnerApproval' || job.status === 'PendingExternalApproval')
      && !isOpenPlannedJob(job))
  }

  // Birim Dışı Onay Bekleyen: Taleplerim external-pending ile aynı (#3999) + sahip onaylı (#2826).
  if (view === 'approved') {
    return outgoing.filter(job => {
      const matchesMyExternalPending = job.requestType === 'ExternalUnit'
        && (job.status === 'PendingExternalApproval' || (job.status === 'Active' && job.taskCount === 0))
        && !isOpenPlannedJob(job)
        && !isJobOverdue(job)
      const ownerApproved = (job.departments?.some(department => department.role === 'Owner' && department.decidedAtUtc != null) ?? false)
        && job.status !== 'Completed'
        && job.status !== 'Cancelled'
        && job.status !== 'Rejected'
        && !(job.status === 'Active' && job.taskCount > 0)
        && !isOpenPlannedJob(job)
      return matchesMyExternalPending || ownerApproved
    })
  }

  if (view === 'in-progress') {
    return outgoing.filter(job => job.status === 'Active' && job.taskCount > 0 && !isOpenPlannedJob(job) && !isJobOverdue(job))
  }

  if (view === 'completed') {
    return outgoing.filter(job => job.status === 'Completed')
  }

  return outgoing.filter(job => job.status === 'Rejected' || job.status === 'Cancelled')
}

async function loadJobsForView(scope: JobListScope, departmentId: string | null, includeDepartmentJobs: boolean): Promise<JobSummary[]> {
  const primaryJobs = await api.getJobs(scope, departmentId)
  if (!includeDepartmentJobs) return primaryJobs

  const departmentJobs = await api.getJobs('department-pool')
  const jobsById = new Map<string, JobSummary>()
  for (const job of primaryJobs) jobsById.set(job.jobId, job)
  for (const job of departmentJobs) jobsById.set(job.jobId, job)
  return [...jobsById.values()]
}

interface JobsPageProps {
  fixedScope?: JobListScope
  mode?: 'external' | 'myRequests' | 'departmentOutgoing'
  notificationJobId?: string | null
  detailOnly?: boolean
  detailContextOverride?: 'incoming' | 'social' | 'returned' | 'edevlet'
  /** Mesaj onayı detayında sayfa adını başlık yapar. */
  detailTitle?: string
  /** e-Devlet Cevap Onayı başlığında küçük e korunur; masaüstü ALL CAPS uygulanmaz. */
  preserveDetailTitleCase?: boolean
  onNotificationDetailClose?: () => void
  /** Detay aksiyonu listeyi yenilesin (Birime Gelen Plana Al, #6ad1f48b). */
  onDetailMutated?: () => void
  /** İade Edilen Talepler detayında yönlendirme başarılı (#3743). */
  onReturnedForwardSuccess?: () => void
  /** İade detayından iptal: Bekleyen listesi düşer (#3956). */
  onReturnedCancelSuccess?: () => void
  /** Vatandaşa Gönderilecek Mesaj Onayı detayında "Talep Durumu Değiştir" (card #2057). */
  onChangeStatusToInProgress?: (jobId: string) => void
  /** Mesaj Onayı Detaylar popup aksiyonları (#2088/#2089): Notu Düzenle / Mesajı Onayla; Yazdır gizlenir.
   *  sent/all scope'ta boş nesne → Yazdır gizlenir, Notu Düzenle/Onayla yok (#2108). */
  messageApprovalActions?: {
    onEditNote?: () => void
    onRelease?: () => void
    canRelease?: boolean
  }
  /** Mesaj Onayı Bekleyen detay popup — onaylayan satırlarını gizle (#3519). */
  hideMessageApprovalPendingFields?: boolean
  /** Onay Bekleyen SMS / e-Devlet detayında Görev Ekleri ve Ekle gizlenir. */
  hideTaskAttachments?: boolean
  /** Artınca açık detay yeniden çekilir (Mesaj Onayı Notu Düzenle, #3975). */
  detailRefreshToken?: number
  /** Mesaj Onayı detayı: Talep Bilgileri'nde Vatandaşa Giden Mesaj (#3563/#3565). */
  showRequestInfoCitizenOutbound?: boolean
  socialActions?: {
    goToConversation?: () => void
    edit?: () => void
    editDisabledTitle?: string
    cancel?: () => void
    cancelDisabledTitle?: string
    onMessageUpdated?: (patch: {
      socialMessageId: string
      category: string | null
      citizenName?: string | null
      citizenPhone?: string | null
      citizenHandle?: string | null
    }) => void
  }
}

export function JobsPage({ fixedScope, mode = 'external', notificationJobId, detailOnly = false, detailContextOverride, detailTitle, preserveDetailTitleCase = false, onNotificationDetailClose, onDetailMutated, onReturnedForwardSuccess, onReturnedCancelSuccess, onChangeStatusToInProgress, messageApprovalActions, hideMessageApprovalPendingFields = false, hideTaskAttachments = false, detailRefreshToken = 0, showRequestInfoCitizenOutbound = false, socialActions }: JobsPageProps) {
  const { t, i18n } = useTranslation()
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const weekendDueMin = useWeekendSlaDueDateMin()
  const isManagerLike = user?.role === 'Manager' || user?.role === 'SystemAdmin'
  const isCitizenRequestManager = hasCitizenRequestManagerRole(user)
  const isReporter = user?.role === 'Reporter'
  // "Başkanlık seviyesi üst düzey yönetici": Üst Düzey Yönetici (Reporter) rolü + Başkanlık birimi (card 645/647).
  const isPresidencyReporter = isReporter && user?.departmentName === 'Başkanlık'
  const locale = getLocale(i18n.language)
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeDeptId, setActiveDeptId] = useState(() => getActiveDepartmentId())
  const [jobs, setJobs] = useState<JobSummary[]>([])
  const { trustedNetwork, serverPaged, serverTotalCount, serverChipCounts, loadGrid } = useServerPagedGrid()
  const jobsGridStateRef = useRef({ filters: {} as Record<string, string>, sortKey: null as string | null, sortDir: null as string | null })
  const [loading, setLoading] = useState(true)
  const hasLoadedJobsRef = useRef(false)
  const [error, setError] = useState<string | null>(null)
  const [jobsPage, setJobsPage] = useState(1)
  const [jobsPageSize, setJobsPageSize] = useState(10)
  const [departments, setDepartments] = useState<Department[]>([])
  const [users, setUsers] = useState<User[]>([])

  const [detail, setDetail] = useState<JobDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [citizenSourceMessage, setCitizenSourceMessage] = useState<SocialMessage | null>(null)
  const [conversationModal, setConversationModal] = useState<{
    socialMessageId: string
    citizenHandle: string
    citizenPhone: string | null
    citizenName: string | null
  } | null>(null)

  const auditLogQuery = useQuery({
    queryKey: queryKeys.jobs.auditLog(detail?.jobId),
    queryFn: () => api.getJobAuditLog(detail!.jobId),
    enabled: !!detail?.jobId,
  })

  const [editModal, setEditModal] = useState<{
    jobId: string
    title: string
    description: string
    priority: string
    startDateUtc: string
    dueDateUtc: string
  } | null>(null)
  const [editSaving, setEditSaving] = useState(false)
  const [detailDueDateEdit, setDetailDueDateEdit] = useState<{ jobId: string; value: string; saving: boolean; mode: 'picking' | 'confirm' } | null>(null)
  const [managerNoteDraft, setManagerNoteDraft] = useState('')
  const [managerNoteSaving, setManagerNoteSaving] = useState(false)
  const [managerNoteSaved, setManagerNoteSaved] = useState(false)
  // Mevcut not için Değiştir/Sil moduna geçildi mi (card #727).
  const [managerNoteEditing, setManagerNoteEditing] = useState(false)
  const [attachmentUploading, setAttachmentUploading] = useState(false)
  const [myRequestEditing, setMyRequestEditing] = useState(false)
  const [myRequestEditDraft, setMyRequestEditDraft] = useState<MyRequestEditDraft | null>(null)
  const [myRequestEditSaving, setMyRequestEditSaving] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null)
  const [cancelModal, setCancelModal] = useState<{ jobId: string; reason: string; saving: boolean; displayNumber?: string; error?: string | null } | null>(null)
  const [staffAssignModal, setStaffAssignModal] = useState<{
    jobId: string
    selectedUserIds: string[]
    users: User[]
    saving: boolean
    selfRequestedOwnerUserId: string | null
    approvalRequired: boolean
    targetApprovalRequired: boolean
    targetDepartmentId: string | null
    requiresProjectConfirmation: boolean
    showProjectNotice: boolean
    projectDecision: boolean | null
  } | null>(null)
  const [filterFrom, setFilterFrom] = useState(() => toDateTimePickerValue(searchParams.get('from') ?? '') || (searchParams.get('from') ?? ''))
  const [filterTo, setFilterTo] = useState(() => toDateTimePickerValue(searchParams.get('to') ?? '') || (searchParams.get('to') ?? ''))
  const [searchText, setSearchText] = useState('')
  const [addressSearch, setAddressSearch] = useState('')

  const isMyRequestsView = mode === 'myRequests'
  const isDepartmentOutgoingView = mode === 'departmentOutgoing'
  const outgoingJobIds = useMemo(
    () => (isDepartmentOutgoingView ? jobs.map(job => job.jobId) : []),
    [isDepartmentOutgoingView, jobs],
  )
  useNewRecordIdsSound(outgoingJobIds, !loading && isDepartmentOutgoingView, {
    targetPathPrefix: '/outgoing-requests',
  })
  const detailContext = detailContextOverride ?? searchParams.get('context')
  const isEdevletDetail = detailContext === 'edevlet' || detail?.sourceType === 'EDevlet'
  const operatorSocialEdit = detailContext === 'social'
  const incomingReturnStatus = searchParams.get('returnStatus')
  const detailHeaderTitle = detailTitle
    ?? (isEdevletDetail
    ? t('edevletBasvurular.detailHeader', 'e-Devlet Vatandaş Talebi')
    : detailContext === 'social'
    ? t('jobs.detail.citizenRequest', 'Vatandaş Talebi')
    : detailContext === 'returned'
      ? t('returnedCitizenRequests.detailTitle', 'İade Edilen Talep')
      : isMyRequestsView
        ? t('nav.myRequests', 'Taleplerim')
        : isDepartmentOutgoingView
          ? t('nav.outgoingRequests', 'Birimden Giden Talepler')
          : detailContext === 'incoming'
            ? t('nav.incomingRequests', 'Birime Gelen Talepler')
            : t('jobs.detail.title', 'İş Detayı'))
  const isIncomingRequestDetail = detailContext === 'incoming'
  const isReturnedRequestDetail = detailContext === 'returned'
  const operatorReturnedEdit = isReturnedRequestDetail && user?.role === 'Operator'
  const operatorCitizenListEdit = operatorSocialEdit || operatorReturnedEdit
  const canEditSocialTitleDescription = operatorSocialEdit
    && detail != null
    && detail.status === 'Active'
    && (detail.tasks?.length ?? 0) === 0
  const incomingStatusFilter = searchParams.get('status') ?? 'pending-approval'
  const hideIncomingApproveCancelByView = isIncomingRequestDetail
    && (incomingStatusFilter === 'in-progress' || incomingStatusFilter === 'approved')
  const canManageIncomingDetailActions = isManagerLike || isCitizenRequestManager
  const canActOnIncomingDetail = detail == null || canCitizenRequestManagerActOnRow(user, {
    isCitizenRequest: isCitizenRequestJob(detail),
    displayNumber: formatJobDisplayNumber(detail),
  })
  const incomingDetailManager = canManageIncomingDetailActions && canActOnIncomingDetail
  const isIncomingInternalAlreadyApproved = isIncomingRequestDetail
    && detail != null
    && detail.requestType === 'InternalUnit'
    && detail.status !== 'PendingOwnerApproval'
    && (
      detail.status === 'Active'
      || (detail.tasks?.some(task =>
        task.currentStatus === 'Waiting'
        || task.currentStatus === 'Assigned'
        || task.currentStatus === 'InProgress'
        || task.currentStatus === 'PendingCloseApproval') ?? false)
    )
  const isRequestDetailContext = isMyRequestsView || isDepartmentOutgoingView || isIncomingRequestDetail || isReturnedRequestDetail || isEdevletDetail
  const canManageCoordination = isManagerLike || isReporter
  const hideIncomingCancelAfterMessageReopen = isIncomingRequestDetail
    && detail != null
    && wasReopenedViaCitizenMessageApproval(detail)
  const canApproveDetail = isRequestDetailContext
    && (isIncomingRequestDetail ? incomingDetailManager : isManagerLike)
    && detail?.status === 'PendingOwnerApproval'
  const activeIncomingTarget = detail?.departments?.find(
    department => department.role === 'Target' && department.departmentId === activeDeptId,
  )
  const jobTargetDepartment = detail?.departments?.find(department => department.role === 'Target')
  const returnedTargetDepartment = jobTargetDepartment
  const isReturnedCancelledDetail = isReturnedRequestDetail
    && (detail?.status === 'Cancelled' || detail?.status === 'Rejected')
  const returnedTargetApproved = isReturnedRequestDetail
    && (detail?.departments ?? []).some(department => department.role === 'Target' && department.approvalStatus === 'Approved')
  const canForwardReturnedDetail = isReturnedRequestDetail
    && !isReturnedCancelledDetail
    && (user?.role === 'Operator' || isCitizenRequestManager)
    && detail != null
    && Boolean(detail.returnedToOperatorAtUtc)
    && !returnedTargetDepartment
  const canEditReturnedDetailJob = canForwardReturnedDetail
  const returnedForwardDepartmentOptions = departments.map(department => ({
    value: department.departmentId,
    label: department.name,
  }))
  const canApproveTargetDetail = isIncomingRequestDetail
    && incomingDetailManager
    && (detail?.requestType === 'ExternalUnit' || detail?.requestType === 'Citizen')
    && detail.status === 'PendingExternalApproval'
    && activeIncomingTarget?.approvalStatus === 'Pending'
    && Boolean(activeDeptId)
  // Birime düşmüş dış talepte görev henüz oluşmadıysa griddeki "Onayla" eylemi
  // personel atama penceresini açar. Detay popup'ı da aynı eylemi sunmalıdır.
  // Mesaj Onayı reopen sonrası da aktif kalır — pasif/disabled Onayla gösterilmez (#6a6aecbc).
  // Açık (terminal olmayan) görev yoksa atama Onayla görünür — reopen sonrası İşleme Alındı (#6a6ae7e2).
  const canAssignIncomingDetail = isIncomingRequestDetail
    && incomingDetailManager
    && (detail?.requestType === 'ExternalUnit' || detail?.requestType === 'Citizen')
    && detail.status === 'Active'
    && countOpenWorkTasks(detail) === 0
  // Yönlendirilmiş talebin sebebi hedef kaydın Notes alanında saklanır (card #1406).
  const forwardTarget = detail?.departments?.find(department => department.role === 'Target' && Boolean(department.notes?.trim())) ?? null
  const forwardReason = forwardTarget?.notes?.trim() ?? null
  // Yalnız yönlendirme sebebi gösterilir (birim adı/"/" yok, #6abf9d24); yeniden yönlendirilmiş
  // talepte Talep Yönlenme Sebebi satırı hiç yoktur (#6abf93b5).
  const forwardReasonDisplay = forwardReason && (detail?.forwardCount ?? 0) < 2 ? (
    <span className="text-teal-800">{forwardReason}</span>
  ) : null
  // Dış birimden gelen (birime düşen) talep, hedef birim yöneticisi onaylayana (personel atayana) kadar
  // başka birime yönlendirilebilir. Hem onay bekleyen (PendingExternalApproval) hem de otomatik aktifleşmiş
  // ama henüz atanmamış (Active, görev yok) hedefler kapsanır; atama yapılınca buton kaybolur (cards #1405/#1407).
  // Bir kez yönlendirilmiş talep yeniden yönlendirilemez (card #1413).
  const canForwardCitizenTargetDetail = detail?.requestType === 'Citizen'
    && isIncomingRequestDetail
    && incomingDetailManager
    && !forwardReason
    && jobTargetDepartment != null
    && (
      (detail.status === 'PendingExternalApproval' && jobTargetDepartment.approvalStatus === 'Pending')
      || (detail.status === 'Active' && countOpenWorkTasks(detail) === 0)
    )
  // Hedef birim talebi talep sahibi birime geri yönlendirdiyse sahip birim 1 kez daha yönlendirebilir (#6abf8422).
  const forwardedBackToOwnerDetail = detail?.requestType === 'ExternalUnit'
    && forwardReason != null
    && jobTargetDepartment != null
    && jobTargetDepartment.departmentId === detail.ownerDepartmentId
  const canForwardTargetDetail = (
    (detail?.requestType === 'ExternalUnit' && (canApproveTargetDetail || canAssignIncomingDetail))
    || canForwardCitizenTargetDetail
  ) && (!forwardReason || forwardedBackToOwnerDetail)
  // Yönlendirme dropdown'ı: mevcut hedef ve talep sahibi birim hariç tüm birimler ("Talebin Gideceği Birim").
  // Başkanlık seviyesi birimler (Başkanlık / Daire) hiçbir zaman listelenmez (card #1410).
  // VTY vatandaş talebinde tüm birimler listelenir (#3449).
  const forwardDepartmentOptions = (canForwardCitizenTargetDetail
    ? departments.filter(department => department.departmentId !== jobTargetDepartment?.departmentId)
    : departments.filter(department =>
      department.departmentId !== activeDeptId
      // İlk yönlendirmede talep sahibi birim de seçilebilir; geri yönlendirilmiş talepte seçilemez (#6abf8422).
      && (!forwardReason || department.departmentId !== detail?.ownerDepartmentId)
      && (department.departmentId === detail?.ownerDepartmentId || !isPresidencyLevelDepartment(department))))
    .map(department => ({ value: department.departmentId, label: department.name }))
  const needsDepartmentCatalog = canManageCoordination
    || (isIncomingRequestDetail && (isManagerLike || isCitizenRequestManager))
    || canForwardReturnedDetail
  const incomingPendingCloseTask = isIncomingRequestDetail && incomingDetailManager
    ? detail?.tasks.find(task => task.currentStatus === 'PendingCloseApproval') ?? null
    : null
  const canApproveIncomingCloseDetail = incomingPendingCloseTask != null
  // Birim dışı talepte hedef birim yöneticisi onayladıysa talep sahibi tarafı iptal edemez (#6abf73f8);
  // Birimden Giden ve Taleplerim detayında geçerlidir.
  const isDepartmentOutgoingTargetApprovedDetail = (isDepartmentOutgoingView || isMyRequestsView)
    && detail != null
    && detail.requestType === 'ExternalUnit'
    && detail.departments.some(department => department.role === 'Target' && department.approvalStatus === 'Approved')
  const canCancelIncomingDetail = isIncomingRequestDetail
    && incomingDetailManager
    && detail != null
    && !isIncomingInternalAlreadyApproved
    && !hideIncomingCancelAfterMessageReopen
    && (
      detail.status === 'PendingOwnerApproval'
      || detail.status === 'PendingExternalApproval'
      || detail.status === 'Active'
      || (detail.tasks?.some(task =>
        task.currentStatus === 'Waiting'
        || task.currentStatus === 'Assigned'
        || task.currentStatus === 'InProgress'
        || task.currentStatus === 'PendingCloseApproval') ?? false)
    )
  const isEdevletSourceDetail = detail?.sourceType === 'EDevlet'
  const canCancelSocialDetail = detailContext === 'social'
    && detail != null
    && !isEdevletSourceDetail
    && isCitizenProcessingReceivedState(detail)
  const canCancelDetail = isIncomingRequestDetail
    ? canCancelIncomingDetail
    : isRequestDetailContext
      && (isManagerLike || isMyRequestsView)
      && detail != null
      && (detail.status === 'PendingOwnerApproval' || detail.status === 'PendingExternalApproval' || detail.status === 'Active')
      && !isDepartmentOutgoingTargetApprovedDetail
      && !hideIncomingCancelAfterMessageReopen
  const showWorkflowSections = !isMyRequestsView
    && !isDepartmentOutgoingView
    && !isEdevletDetail
    && detailContext !== 'incoming'
    && detailContext !== 'returned'
    && detailContext !== 'social'
  // Birime Gelen (hedef yönetici/sorumlu/VTY) + Birimden Giden (sahip yönetici/sorumlu) Son Tarih Değiştir
  // (#1673/#1666). Terminal durumlar hariç.
  const dueDateLeadershipDepartmentId = isIncomingRequestDetail
    ? (activeIncomingTarget?.departmentId ?? activeDeptId ?? detail?.departments?.find(department => department.role === 'Target')?.departmentId)
    : isDepartmentOutgoingView
      ? detail?.ownerDepartmentId
      : null
  const isResponsibleForDueDateDept = dueDateLeadershipDepartmentId != null
    && user?.userId != null
    && departments.some(department =>
      department.departmentId === dueDateLeadershipDepartmentId
      && (department.responsibleUserIds ?? []).includes(user.userId))
  const canCitizenRequestManagerChangeDueDate = isCitizenRequestManager
    && isIncomingRequestDetail
    && detail != null
    && isCitizenRequestJob(detail)
    && canCitizenRequestManagerActOnRow(user, {
      isCitizenRequest: true,
      displayNumber: formatJobDisplayNumber(detail),
    })
    && activeIncomingTarget != null
  const canChangeDetailDueDate = (isIncomingRequestDetail || isDepartmentOutgoingView)
    && detail != null
    && (detail.status === 'Draft' || detail.status === 'PendingOwnerApproval' || detail.status === 'PendingExternalApproval' || detail.status === 'Active')
    && (isManagerLike || isResponsibleForDueDateDept || canCitizenRequestManagerChangeDueDate)
  // Yönetici Notu: yönetici, kendi gelen/giden talep bağlamında talep tamamlanmadığı
  // veya iptal edilmediği sürece not ekleyebilir, değiştirebilir ya da silebilir.
  const canEditManagerNote = (isMyRequestsView || isDepartmentOutgoingView || isIncomingRequestDetail)
    && (isManagerLike || isReporter)
    && detail != null
    && detail.status !== 'Completed' && detail.status !== 'Cancelled'
  // Her yönetici yalnız kendi notunu yönetir; taslak/düzenleme bu nota bağlanır (#6abf44d1).
  const ownManagerNoteText = detail?.managerNotes?.find(note => note.authorUserId === user?.userId)?.text ?? ''
  // Yönetici Notu sütunu tüm talep detaylarında görünür (card 468).
  // Vatandaş talebinde gizlenir (#895); Birime Gelen vatandaş detayında kurum içi ile aynı kart (#4179).
  const isCitizenRequestDetail = detail != null && isCitizenRequestJob(detail)
  const incomingReturnTargetDepartment = activeIncomingTarget ?? jobTargetDepartment
  const returnToOperatorDepartmentId = incomingReturnTargetDepartment?.departmentId ?? activeDeptId
  const canReturnToOperatorDetail = isIncomingRequestDetail
    && isCitizenRequestDetail
    && incomingDetailManager
    && detail != null
    && isCitizenProcessingReceivedState(detail)
    && Boolean(returnToOperatorDepartmentId)
    && incomingReturnTargetDepartment != null
    && (incomingReturnTargetDepartment.approvalStatus === 'Approved'
      || incomingReturnTargetDepartment.approvalStatus === 'Pending')
  const showCancelledCitizenOutboundInRequestInfo = showRequestInfoCitizenOutbound
    || (detailContextOverride === 'social'
      && detail != null
      && (detail.status === 'Cancelled' || detail.status === 'Rejected'))
  const showManagerNoteColumn = isRequestDetailContext
    && (!isCitizenRequestDetail || isIncomingRequestDetail)
    && !(isIncomingRequestDetail
      && detail?.sourceType === 'EDevlet'
      && (detail.title ?? '').toLocaleLowerCase('tr').includes('bilgilendirilme'))
  const currentDepartmentOutgoingView = getDepartmentOutgoingView(searchParams.get('view'))
  const currentRequestFlowFilter = getRequestFlowFilter(searchParams.get('flow'))
  const rawMyRequestsView = getMyRequestsView(searchParams.get('view'), isManagerLike, isReporter)
  const currentMyRequestsView = isManagerLike && currentRequestFlowFilter === 'internal' && rawMyRequestsView === 'external-pending'
    ? 'in-progress'
    : rawMyRequestsView
  const activeJobView = isMyRequestsView ? currentMyRequestsView : currentDepartmentOutgoingView
  const showTaskOwnerColumn = isMyRequestsView
    ? ['in-progress', 'completed', 'rejected'].includes(activeJobView)
    : false
  // Tamamlanan / İptal Taleplerim: Gittiği Yer, Görevi Yapan'dan önce (#6a75e470).
  const destinationBeforeOwner = showTaskOwnerColumn
    && isMyRequestsView
    && (activeJobView === 'completed' || activeJobView === 'rejected')
  const hideJobsDueDateColumn = (isMyRequestsView || isDepartmentOutgoingView) && (
    activeJobView === 'rejected'
    || activeJobView === 'completed'
    || (isDepartmentOutgoingView && (activeJobView === 'pending' || activeJobView === 'approved' || activeJobView === 'in-progress'))
  )
  const showDepartmentOutgoingCreatedBy = isDepartmentOutgoingView && activeJobView !== 'overdue'
  const showJobsGridStatusColumn = (isMyRequestsView || isDepartmentOutgoingView)
    && (activeJobView === 'all'
      || (isDepartmentOutgoingView && activeJobView === 'overdue'))
  const jobsTableColumnCount = useMemo(() => {
    let count = 1
    if (isMyRequestsView || isDepartmentOutgoingView) count += 2
    if (showDepartmentOutgoingCreatedBy) count += 1
    count += 1
    if (showTaskOwnerColumn) count += 1
    count += 1
    if (!(isMyRequestsView || isDepartmentOutgoingView)) count += 3
    if (!hideJobsDueDateColumn) count += 1
    if ((isMyRequestsView || isDepartmentOutgoingView) && activeJobView === 'approved') count += 1
    if ((isMyRequestsView || isDepartmentOutgoingView) && activeJobView === 'completed') count += 1
    if ((isMyRequestsView || isDepartmentOutgoingView) && activeJobView === 'rejected') count += 1
    if (showJobsGridStatusColumn) count += 1
    count += 1
    return count
  }, [activeJobView, hideJobsDueDateColumn, isDepartmentOutgoingView, isMyRequestsView, showDepartmentOutgoingCreatedBy, showJobsGridStatusColumn, showTaskOwnerColumn])
  // Yönetici/sorumlu: Bekleyen + Onaylanan yerine tek "Yapılmakta Olan Taleplerim".
  const myRequestViews = isManagerLike
    ? MY_REQUEST_VIEWS.filter(view => view.value !== 'pending' && view.value !== 'approved')
    : isReporter
      // Üst Düzey Yönetici: "Bekleyen Taleplerim"den sonra "Yapılmakta Olan Taleplerim".
      ? (['pending', 'in-progress', 'overdue', 'planned', 'completed', 'rejected', 'all'] as MyRequestsView[])
          .map(value => MY_REQUEST_VIEWS.find(view => view.value === value)!)
      : (['pending', 'approved', 'overdue', 'planned', 'completed', 'rejected', 'all'] as MyRequestsView[])
          .map(value => MY_REQUEST_VIEWS.find(view => view.value === value)!)
  const reporterDepartmentParam = searchParams.get('departmentId')
  const reporterDepartmentId = isReporter
    ? reporterDepartmentParam === 'all' ? '' : reporterDepartmentParam ?? ''
    : ''
  const currentMyRequestsViewLabel = t(myRequestViews.find(view => view.value === currentMyRequestsView)?.labelKey ?? 'jobs.myViews.pending', 'Bekleyen Taleplerim')
  const currentDepartmentOutgoingViewLabel = t(
    DEPARTMENT_OUTGOING_VIEWS.find(view => view.value === currentDepartmentOutgoingView)?.labelKey ?? 'jobs.outgoingViews.pending',
    'Bekleyen Talepler',
  )
  const detailStatusClass = detail != null && isOpenPlannedJob({ ...detail, taskCount: detail.tasks?.length ?? 0 })
    ? 'text-[#d4a017]'
    : detail?.status === 'PendingOwnerApproval'
    || detail?.status === 'PendingExternalApproval'
    || (isIncomingRequestDetail
      && detail?.status === 'Active'
      && countOpenWorkTasks(detail) === 0)
    || (isCitizenRequestDetail && isCitizenProcessingReceivedState(detail))
    ? 'text-sky-500'
    : detail?.status === 'Active'
    ? 'text-[#f97316]'
    : detail?.status === 'Completed'
      ? 'text-emerald-600'
      : (detail?.status === 'Cancelled' || detail?.status === 'Rejected')
        ? 'text-red-600'
        : 'text-slate-900'
  const scope = useMemo<JobListScope>(() => {
    if (fixedScope) return fixedScope
    const raw = (searchParams.get('scope') as JobListScope | null) ?? 'department-pool'
    return EXTERNAL_SCOPES.some(s => s.value === raw) || raw === 'rejected' ? raw : 'department-pool'
  }, [fixedScope, searchParams])
  // Taleplerim yalnızca kullanıcının kendi oluşturduğu talepleri gösterir (backend "mine" scope);
  // departman havuzu merge edilmez — aksi halde başka kullanıcıların talepleri sızıyordu (card 6a3984de).
  const includeDepartmentJobs = false

  // "pending-approval" görünümü "Birime Gelen Talepler" varsayılan sayfasının kopyasıydı;
  // bu eski bağlantılar artık Birime Gelen Talepler'e yönlendirilir.
  useEffect(() => {
    if (!fixedScope && searchParams.get('scope') === 'pending-approval') {
      navigate('/incoming-requests', { replace: true })
    }
  }, [fixedScope, searchParams, navigate])

  // auto-open detail drawer when ?jobId=... is in the URL (e.g. linked from social messages)
  const autoOpenJobId = notificationJobId ?? searchParams.get('jobId')

  // "Birime Gelen Talepler" varsayılan liste görünümü artık /incoming-requests sayfasının
  // kopyasıydı; tek bir talep (jobId) açılmadığında bu eski sayfaya düşülmemesi için
  // gerçek "Birime Gelen Talepler" sayfasına yönlendirilir (card 431).
  useEffect(() => {
    if (mode === 'external' && !autoOpenJobId) {
      navigate('/incoming-requests?kind=all', { replace: true })
    }
  }, [mode, autoOpenJobId, navigate])

  useEffect(() => {
    const handler = () => setActiveDeptId(getActiveDepartmentId())
    window.addEventListener('activeDepartmentChanged', handler)
    return () => window.removeEventListener('activeDepartmentChanged', handler)
  }, [])

  useEffect(() => {
    if (!needsDepartmentCatalog) return

    let cancelled = false
    api.getDepartments()
      .then(items => {
        if (!cancelled) setDepartments(items)
      })
      .catch(() => {
        if (!cancelled) setDepartments([])
      })

    return () => { cancelled = true }
  }, [needsDepartmentCatalog])

  useEffect(() => {
    if (!detail?.departments.some(department => department.role === 'Target' && Boolean(department.notes?.trim()))) return
    if (users.length > 0) return

    let cancelled = false
    api.getUsers()
      .then(items => {
        if (!cancelled) setUsers(items)
      })
      .catch(() => {
        if (!cancelled) setUsers([])
      })

    return () => { cancelled = true }
  }, [detail?.jobId, detail?.departments, users.length])

  useEffect(() => {
    let cancelled = false
    if (!hasLoadedJobsRef.current) setLoading(true)
    if (detailOnly && autoOpenJobId) {
      void openDetail(autoOpenJobId)
        .finally(() => {
          if (!cancelled) {
            hasLoadedJobsRef.current = true
            setLoading(false)
          }
        })
      return () => { cancelled = true }
    }
    if (trustedNetwork === null) return
    const jobsPromise = serverPaged
      ? loadGrid(
        () => loadJobsForView(scope, reporterDepartmentId, includeDepartmentJobs),
        grid => api.getJobsGrid(scope, reporterDepartmentId, null, grid),
        {
          page: jobsPage,
          pageSize: jobsPageSize,
          search: searchText,
          view: isMyRequestsView ? currentMyRequestsView : isDepartmentOutgoingView ? currentDepartmentOutgoingView : undefined,
          from: filterFrom,
          to: filterTo,
          addressSearch,
          flow: currentRequestFlowFilter,
          gridMode: isMyRequestsView ? 'myRequests' : isDepartmentOutgoingView ? 'outgoing' : 'external',
          excludeCitizen: isMyRequestsView && (user?.role === 'Operator' || hasCitizenRequestManagerRole(user)),
          filters: jobsGridStateRef.current.filters,
          sortKey: jobsGridStateRef.current.sortKey,
          sortDir: jobsGridStateRef.current.sortDir,
        },
      )
      : loadJobsForView(scope, reporterDepartmentId, includeDepartmentJobs)
    jobsPromise
      .then(jobList => {
        if (cancelled) return
        hasLoadedJobsRef.current = true
        setJobs(jobList)
        if (autoOpenJobId) void openDetail(autoOpenJobId)
      })
      .catch(err => { if (!cancelled) setError(err instanceof Error ? err.message : t('common.error')) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [scope, t, activeDeptId, reporterDepartmentId, includeDepartmentJobs, trustedNetwork, jobsPage, jobsPageSize, searchText, filterFrom, filterTo, addressSearch, currentRequestFlowFilter, currentMyRequestsView, currentDepartmentOutgoingView, isMyRequestsView, isDepartmentOutgoingView, user?.role]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!detailRefreshToken) return
    void refreshDetail()
  }, [detailRefreshToken]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (detailOnly || trustedNetwork === null) return

    const intervalId = window.setInterval(() => {
      const refreshPromise = serverPaged
        ? loadGrid(
          () => loadJobsForView(scope, reporterDepartmentId, includeDepartmentJobs),
          grid => api.getJobsGrid(scope, reporterDepartmentId, null, grid),
          {
            page: jobsPage,
            pageSize: jobsPageSize,
            search: searchText,
            view: isMyRequestsView ? currentMyRequestsView : isDepartmentOutgoingView ? currentDepartmentOutgoingView : undefined,
            from: filterFrom,
            to: filterTo,
            addressSearch,
            flow: currentRequestFlowFilter,
            gridMode: isMyRequestsView ? 'myRequests' : isDepartmentOutgoingView ? 'outgoing' : 'external',
            excludeCitizen: isMyRequestsView && (user?.role === 'Operator' || hasCitizenRequestManagerRole(user)),
            filters: jobsGridStateRef.current.filters,
            sortKey: jobsGridStateRef.current.sortKey,
            sortDir: jobsGridStateRef.current.sortDir,
          },
        )
        : loadJobsForView(scope, reporterDepartmentId, includeDepartmentJobs)
      refreshPromise
        .then(jobList => {
          setJobs(jobList)
          setError(null)
        })
        .catch(err => setError(err instanceof Error ? err.message : t('common.error')))

      if (detail?.jobId) {
        api.getJobById(detail.jobId)
          .then(setDetail)
          .catch(() => undefined)
      }
    }, 30000)

    return () => window.clearInterval(intervalId)
  }, [detail?.jobId, detailOnly, scope, t, activeDeptId, reporterDepartmentId, includeDepartmentJobs, trustedNetwork, serverPaged, jobsPage, jobsPageSize, searchText, filterFrom, filterTo, addressSearch, currentRequestFlowFilter, currentMyRequestsView, currentDepartmentOutgoingView, isMyRequestsView, isDepartmentOutgoingView, user?.role, loadGrid])

  const reload = async () => {
    try {
      if (serverPaged) {
        setJobs(await loadGrid(
          () => loadJobsForView(scope, reporterDepartmentId, includeDepartmentJobs),
          grid => api.getJobsGrid(scope, reporterDepartmentId, null, grid),
          {
            page: jobsPage,
            pageSize: jobsPageSize,
            search: searchText,
            view: isMyRequestsView ? currentMyRequestsView : isDepartmentOutgoingView ? currentDepartmentOutgoingView : undefined,
            from: filterFrom,
            to: filterTo,
            addressSearch,
            flow: currentRequestFlowFilter,
            gridMode: isMyRequestsView ? 'myRequests' : isDepartmentOutgoingView ? 'outgoing' : 'external',
            excludeCitizen: isMyRequestsView && (user?.role === 'Operator' || hasCitizenRequestManagerRole(user)),
            filters: jobsGridStateRef.current.filters,
            sortKey: jobsGridStateRef.current.sortKey,
            sortDir: jobsGridStateRef.current.sortDir,
          },
        ))
      } else {
        setJobs(await loadJobsForView(scope, reporterDepartmentId, includeDepartmentJobs))
      }
    }
    catch (err) { setError(err instanceof Error ? err.message : t('common.error')) }
  }

  const showRequestFlowFilters = isMyRequestsView && user?.role !== 'SystemAdmin' && !isReporter
  const hideCitizenRequestsFromMyRequests = isMyRequestsView && (user?.role === 'Operator' || hasCitizenRequestManagerRole(user))
  const canMutatePreApprovalJob = (job: JobSummary | JobDetail) => (
    isPreApprovalStatus(job.status) &&
    (user?.role === 'SystemAdmin' || isManagerLike)
  )
  const scopeLabel = scope === 'rejected'
    ? t('jobs.scopes.rejected', 'İptal/Red Edilen')
    : t(EXTERNAL_SCOPES.find(item => item.value === scope)?.labelKey ?? 'jobs.scopes.departmentPool', 'Onaylanan Talepler')

  type EnrichedJobRow = JobSummary & {
    destinationText: string
    ownerDecidedAtUtc: string | null
    cancelReturnStatus: string
  }

  const enrichJobRow = useCallback((job: JobSummary): EnrichedJobRow => {
    const targets = getTargetJobDepartments(job)
    const destinationText = targets.length > 0
      ? targets.map(d => d.departmentName ?? '').filter(Boolean).join(', ')
      : job.ownerDepartmentName ?? ''
    const ownerDecidedAtUtc = job.departments?.find(d => d.role === 'Owner')?.decidedAtUtc ?? null
    return { ...job, destinationText, ownerDecidedAtUtc, cancelReturnStatus: 'İptal' }
  }, [])

  const getJobColumnValue = useCallback((key: string, row: EnrichedJobRow): string => {
    if (key === 'destinationText') return row.destinationText
    if (key === 'cancelReturnStatus') return row.cancelReturnStatus
    if (key === 'jobNumber') return formatJobDisplayNumber(row)
    if (key === 'status') return getJobDisplayStatus(t, row)
    if (key === 'priority') return getPriorityLabel(t, row.priority)
    if (key === 'createdAtUtc') return formatDateTime(row.createdAtUtc ?? null, locale)
    if (key === 'dueDateUtc') return formatDateTime(row.dueDateUtc ?? null, locale)
    if (key === 'ownerDecidedAtUtc') return formatDateTime(row.ownerDecidedAtUtc ?? null, locale)
    if (key === 'completedAtUtc') return formatDateTime(row.completedAtUtc ?? null, locale)
    if (key === 'updatedAtUtc') return formatDateTime(row.updatedAtUtc ?? null, locale)
    return String((row as unknown as Record<string, unknown>)[key] ?? '')
  }, [t, locale])

  const visibleJobs = useMemo(() => {
    if (serverPaged) return jobs
    let result: typeof jobs

    if (isMyRequestsView) {
      const myJobs = filterMyRequests(jobs, currentMyRequestsView, isReporter, isManagerLike)
        .filter(job => !hideCitizenRequestsFromMyRequests || !isCitizenRequestJob(job))
      result = showRequestFlowFilters ? myJobs.filter(job => matchesRequestFlow(job.requestType, currentRequestFlowFilter)) : myJobs
    } else if (isDepartmentOutgoingView) {
      result = filterDepartmentOutgoingRequests(jobs, currentDepartmentOutgoingView)
    } else {
      const externalJobs = jobs.filter(job => job.requestType === 'ExternalUnit')
      result = scope === 'department-pool'
        ? externalJobs.filter(job => job.status === 'Active' || job.status === 'Completed')
        : externalJobs
    }

    if (filterFrom || filterTo) {
      const fromPie = searchParams.get('fromPie') === '1'
      const useDueDatePeriod =
        !fromPie
        && ((isMyRequestsView && currentMyRequestsView === 'overdue')
          || (isDepartmentOutgoingView && currentDepartmentOutgoingView === 'overdue'))
      const fromDay = toLocalDateKey(filterFrom)
      const toDay = toLocalDateKey(filterTo)
      result = result.filter(job => {
        const raw = useDueDatePeriod ? job.dueDateUtc : job.createdAtUtc
        if (!raw) return false
        const d = toLocalDateKey(raw)
        if (fromDay && d < fromDay) return false
        if (toDay && d > toDay) return false
        return true
      })
    }

    if (searchText.trim()) {
      result = result.filter(job => matchesBannerSearch(
        searchText,
        JOB_SEARCH_COLUMN_KEYS.map(key => getJobColumnValue(key, enrichJobRow(job))),
      ))
    }
    if (addressSearch.trim()) {
      result = result.filter(job => matchesAddressSearch(addressSearch, job.neighborhood, job.street, job.streetNo))
    }

    return result
  }, [addressSearch, currentDepartmentOutgoingView, currentMyRequestsView, currentRequestFlowFilter, enrichJobRow, filterFrom, filterTo, getJobColumnValue, hideCitizenRequestsFromMyRequests, isDepartmentOutgoingView, isManagerLike, isMyRequestsView, isReporter, jobs, scope, searchParams, searchText, showRequestFlowFilters, serverPaged])

  const myRequestsOverdueCount = useMemo(() => {
    if (serverPaged) return serverChipCounts?.overdue ?? 0
    if (!isMyRequestsView) return 0
    const base = jobs.filter(job => !hideCitizenRequestsFromMyRequests || !isCitizenRequestJob(job))
    const scoped = showRequestFlowFilters
      ? base.filter(job => matchesRequestFlow(job.requestType, currentRequestFlowFilter))
      : base
    let result = filterMyRequests(scoped, 'overdue', isReporter, isManagerLike)
    if (filterFrom || filterTo) {
      const fromPie = searchParams.get('fromPie') === '1'
      const useDueDatePeriod = !fromPie
      const fromDay = toLocalDateKey(filterFrom)
      const toDay = toLocalDateKey(filterTo)
      result = result.filter(job => {
        const raw = useDueDatePeriod ? job.dueDateUtc : job.createdAtUtc
        if (!raw) return false
        const d = toLocalDateKey(raw)
        if (fromDay && d < fromDay) return false
        if (toDay && d > toDay) return false
        return true
      })
    }
    return result.length
  }, [
    isMyRequestsView,
    jobs,
    hideCitizenRequestsFromMyRequests,
    showRequestFlowFilters,
    currentRequestFlowFilter,
    isReporter,
    isManagerLike,
    filterFrom,
    filterTo,
    searchParams,
    serverPaged,
    serverChipCounts,
  ])

  const outgoingOverdueCount = useMemo(() => {
    if (serverPaged) return serverChipCounts?.overdue ?? 0
    if (!isDepartmentOutgoingView) return 0
    return filterDepartmentOutgoingRequests(jobs, 'overdue').length
  }, [isDepartmentOutgoingView, jobs, serverPaged, serverChipCounts])

  const myRequestsPlannedCount = useMemo(() => {
    if (serverPaged) return serverChipCounts?.planned ?? 0
    if (!isMyRequestsView) return 0
    const base = jobs.filter(job => !hideCitizenRequestsFromMyRequests || !isCitizenRequestJob(job))
    const scoped = showRequestFlowFilters
      ? base.filter(job => matchesRequestFlow(job.requestType, currentRequestFlowFilter))
      : base
    return filterMyRequests(scoped, 'planned', isReporter, isManagerLike).length
  }, [
    isMyRequestsView,
    jobs,
    hideCitizenRequestsFromMyRequests,
    showRequestFlowFilters,
    currentRequestFlowFilter,
    isReporter,
    isManagerLike,
    serverPaged,
    serverChipCounts,
  ])

  const outgoingPlannedCount = useMemo(() => {
    if (serverPaged) return serverChipCounts?.planned ?? 0
    if (!isDepartmentOutgoingView) return 0
    return filterDepartmentOutgoingRequests(jobs, 'planned').length
  }, [isDepartmentOutgoingView, jobs, serverPaged, serverChipCounts])

  const { sortKey: jobsSortKey, sortDir: jobsSortDir, toggleSort: _toggleJobsSort, sortItems: sortJobs } = useSortable()
  const { filters: jobFilters, setFilter: setJobFilter, clearFilters: clearJobFilters, matchesFilters: jobMatchesFilters, hasActiveFilters: hasActiveJobColumnFilters } = useColumnFilters()
  const defaultJobsSortKey = (() => {
    const isListView = isMyRequestsView || isDepartmentOutgoingView
    if (isListView && activeJobView === 'completed') return 'completedAtUtc'
    if (isListView && activeJobView === 'rejected') return 'updatedAtUtc'
    if (isListView && activeJobView === 'approved') return 'ownerDecidedAtUtc'
    if (isListView && activeJobView === 'planned') return 'plannedAtUtc'
    if (isListView && (activeJobView === 'in-progress' || activeJobView === 'external-pending')) return 'updatedAtUtc'
    return 'createdAtUtc'
  })()
  jobsGridStateRef.current = {
    filters: jobFilters,
    sortKey: jobsSortKey ?? defaultJobsSortKey,
    sortDir: jobsSortKey ? jobsSortDir : 'desc',
  }
  useEffect(() => {
    if (!serverPaged || !hasLoadedJobsRef.current) return
    void reload()
  }, [jobFilters, jobsSortKey, jobsSortDir]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggleJobsSort = (key: string) => {
    _toggleJobsSort(key)
    setJobsPage(1)
  }

  const columnFilteredJobs = useMemo(
    () => {
      const rows = visibleJobs
        .map(job => ({
          ...enrichJobRow(job),
          statusSortText: getJobDisplayStatus(t, job),
        }))
      return serverPaged ? rows : rows.filter(job => jobMatchesFilters(job, getJobColumnValue))
    },
    [visibleJobs, jobMatchesFilters, enrichJobRow, getJobColumnValue, t, serverPaged],
  )

  useEffect(() => { setJobsPage(1) }, [jobFilters])

  useEffect(() => {
    setFilterFrom(toDateTimePickerValue(searchParams.get('from') ?? '') || (searchParams.get('from') ?? ''))
    setFilterTo(toDateTimePickerValue(searchParams.get('to') ?? '') || (searchParams.get('to') ?? ''))
  }, [searchParams])

  useEffect(() => {
    queueMicrotask(() => {
      setJobsPage(1)
      setFilterFrom('')
      setFilterTo('')
      setSearchText('')
      clearJobFilters()
      setDetail(null)
      setEditModal(null)
      setConfirmDialog(null)
      setError(null)
    })
  }, [activeDeptId, clearJobFilters])

  const pagedJobs = useMemo(
    () => {
      // Tamamlanan/İptal görünümlerinde tamamlanma/iptal tarihine göre, diğerlerinde talep tarihine
      // göre en yeni en üstte varsayılan sırala (card #722).
      const isListView = isMyRequestsView || isDepartmentOutgoingView
      const isCompletedView = isListView && activeJobView === 'completed'
      const isRejectedView = isListView && activeJobView === 'rejected'
      const isApprovedView = isListView && activeJobView === 'approved'
      const isPlannedView = isListView && activeJobView === 'planned'
      const isActionLandingView = isListView && (activeJobView === 'in-progress' || activeJobView === 'external-pending')
      const newestFirst = [...columnFilteredJobs].sort((a, b) => {
        const actionTime = (job: typeof a) => isCompletedView
          ? job.completedAtUtc
          : isRejectedView
            ? job.updatedAtUtc
            : isApprovedView
              ? (job.ownerDecidedAtUtc ?? job.updatedAtUtc)
              : isPlannedView
                ? (job.plannedAtUtc ?? job.updatedAtUtc)
                : isActionLandingView
                  ? (job.updatedAtUtc ?? job.createdAtUtc)
                  : job.createdAtUtc
        return new Date(actionTime(b) ?? 0).getTime() - new Date(actionTime(a) ?? 0).getTime()
      })
      if (serverPaged) return sortJobs(newestFirst)
      return sortJobs(newestFirst).slice((jobsPage - 1) * jobsPageSize, jobsPage * jobsPageSize)
    },
    [columnFilteredJobs, jobsPage, jobsPageSize, sortJobs, isMyRequestsView, isDepartmentOutgoingView, activeJobView, serverPaged],
  )

  const setMyRequestsView = (view: MyRequestsView) => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('view', view)
    setSearchParams(nextParams, { replace: true })
    setJobsPage(1)
    clearJobFilters()
  }

  const setRequestFlowFilter = (filter: RequestFlowFilter) => {
    const nextParams = new URLSearchParams(searchParams)
    if (filter === 'all') nextParams.delete('flow')
    else nextParams.set('flow', filter)
    if (isManagerLike) {
      if (filter === 'internal' && currentMyRequestsView === 'external-pending') {
        nextParams.set('view', 'in-progress')
      } else if (filter !== 'internal') {
        nextParams.set('view', 'external-pending')
      }
    }
    setSearchParams(nextParams, { replace: true })
    setJobsPage(1)
    clearJobFilters()
  }

  const setReporterDepartment = (departmentId: string) => {
    const nextParams = new URLSearchParams(searchParams)
    if (departmentId) nextParams.set('departmentId', departmentId)
    else nextParams.set('departmentId', 'all')
    setSearchParams(nextParams, { replace: true })
    setJobsPage(1)
    clearJobFilters()
  }

  const setDepartmentOutgoingView = (view: DepartmentOutgoingView) => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('view', view)
    setSearchParams(nextParams, { replace: true })
    setJobsPage(1)
    clearJobFilters()
  }

  const openDetail = async (jobId: string) => {
    setDetailLoading(true)
    try {
      const d = await api.getJobById(jobId)
      setDetail(d)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setDetailLoading(false)
    }
  }

  const refreshDetail = async () => {
    if (!detail) return
    try { setDetail(await api.getJobById(detail.jobId)) } catch { /* ignore */ }
    await reload()
  }

  useEffect(() => {
    if (!detail || !isCitizenRequestJob(detail)) {
      setCitizenSourceMessage(null)
      return
    }
    let cancelled = false
    async function loadCitizenSourceMessage() {
      const directMessageId = detail!.sourceType === 'SocialMessage' && detail!.sourceRefId
        ? detail!.sourceRefId
        : detail!.sourceSocialMessageId ?? null
      if (directMessageId) {
        try {
          const message = await api.getSocialMessageById(directMessageId)
          if (!cancelled) setCitizenSourceMessage(message)
          return
        } catch {
          /* fall through */
        }
      }
      try {
        const messages = await api.getSocialMessages()
        if (!cancelled) {
          setCitizenSourceMessage(messages.find(message => message.jobId === detail!.jobId) ?? null)
        }
      } catch {
        if (!cancelled) setCitizenSourceMessage(null)
      }
    }
    void loadCitizenSourceMessage()
    return () => { cancelled = true }
  }, [detail?.jobId, detail?.sourceRefId, detail?.sourceSocialMessageId, detail?.sourceType])

  const openCitizenConversationModal = () => {
    if (!detail) return
    const socialMessageId = detail.sourceType === 'SocialMessage' && detail.sourceRefId
      ? detail.sourceRefId
      : detail.sourceSocialMessageId ?? citizenSourceMessage?.socialMessageId
    if (!socialMessageId) return
    setConversationModal({
      socialMessageId,
      citizenHandle: citizenSourceMessage?.citizenHandle ?? detail.citizenName ?? detail.citizenPhone ?? '',
      citizenPhone: detail.citizenPhone ?? citizenSourceMessage?.citizenPhone ?? null,
      citizenName: detail.citizenName ?? citizenSourceMessage?.citizenName ?? null,
    })
  }

  // Yönetici, talep detayında görevin bekleyen ek süre isteğini görüp onaylar/reddeder (card #1395).
  const [jobExtraTimeReview, setJobExtraTimeReview] = useState<{
    jobId: string
    taskId: string
    proposedDueDateUtc: string | null
    loading: boolean
    saving: boolean
  } | null>(null)

  // Dış birimden gelen talebi başka birime yönlendirme penceresi (cards #1405-#1408).
  const [forwardModal, setForwardModal] = useState<{
    jobId: string
    departmentId: string
    note: string
    saving: boolean
    error: string | null
    mode?: 'incoming' | 'returned'
  } | null>(null)

  const [returnToOperatorModal, setReturnToOperatorModal] = useState<{
    jobId: string
    departmentId: string
    reason: string
    saving: boolean
    error: string | null
    displayNumber?: string
  } | null>(null)

  const openJobExtraTimeReview = async () => {
    if (!detail) return
    const pendingTask = detail.tasks.find(task => task.hasPendingExtraTimeRequest)
    if (!pendingTask) return
    setJobExtraTimeReview({ jobId: detail.jobId, taskId: pendingTask.taskId, proposedDueDateUtc: null, loading: true, saving: false })
    try {
      const pendingTaskDetail = await api.getTaskById(pendingTask.taskId)
      const pendingApproval = pendingTaskDetail.approvals.find(approval => approval.subjectType === 'TaskRevision' && approval.decision === 'Pending')
      // İstenen yeni tarih onay yorumundaki ISO damgasından okunur ("Ek süre iste: <tarih>").
      const proposedDueDateUtc = pendingApproval?.comment?.match(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z/)?.[0] ?? null
      setJobExtraTimeReview(current => (current && current.taskId === pendingTask.taskId
        ? { ...current, proposedDueDateUtc, loading: false }
        : current))
    } catch (err) {
      setJobExtraTimeReview(null)
      setError(err instanceof Error ? err.message : t('common.error'))
    }
  }

  const handleJobExtraTimeDecision = async (decision: 'approve' | 'reject') => {
    if (!jobExtraTimeReview) return
    setJobExtraTimeReview(current => (current ? { ...current, saving: true } : current))
    try {
      if (decision === 'approve') {
        await api.approveTaskRevision(jobExtraTimeReview.taskId, t('tasks.actions.extraTimeApproved', 'Onaylanan ek süre'), jobExtraTimeReview.proposedDueDateUtc)
        invalidateTasks(queryClient, jobExtraTimeReview.taskId, jobExtraTimeReview.jobId)
      } else {
        await api.rejectTaskRevision(jobExtraTimeReview.taskId, t('tasks.actions.extraTimeRejected', 'Ek süre talebi reddedildi.'))
      }
      setJobExtraTimeReview(null)
      await refreshDetail()
      emitPageToast(decision === 'approve'
        ? t('tasks.actions.extraTimeApproved', 'Onaylanan ek süre')
        : t('tasks.actions.extraTimeRejected', 'Ek süre talebi reddedildi.'),
      decision === 'approve' ? 'success' : 'error')
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
      setJobExtraTimeReview(current => (current ? { ...current, saving: false } : current))
    }
  }

  const openDetailDueDateEdit = () => {
    if (!detail) return
    setDetailDueDateEdit({
      jobId: detail.jobId,
      value: toDateTimePickerValue(detail.dueDateUtc),
      saving: false,
      mode: 'picking',
    })
  }

  const closeDetailDueDateEdit = () => {
    setDetailDueDateEdit(null)
  }

  const handleDetailDueDateSave = async () => {
    if (!detail || !detailDueDateEdit) return
    setDetailDueDateEdit(current => current ? { ...current, saving: true } : current)
    try {
      await api.updateJob(detailDueDateEdit.jobId, {
        title: detail.title,
        description: detail.description ?? '',
        priority: detail.priority,
        startDateUtc: detail.startDateUtc,
        dueDateUtc: detailDueDateEdit.value ? new Date(clampDueDatePickerValue(detailDueDateEdit.value, 2, weekendDueMin)).toISOString() : null,
        latitude: detail.latitude,
        longitude: detail.longitude,
        isProject: detail.isProject,
        neighborhood: detail.neighborhood,
        street: detail.street,
        streetNo: detail.streetNo,
        openAddress: detail.openAddress,
      })
      invalidateJobs(queryClient, detailDueDateEdit.jobId)
      invalidateTasks(queryClient, undefined, detailDueDateEdit.jobId)
      setDetailDueDateEdit(null)
      await refreshDetail()
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
      setDetailDueDateEdit(current => current ? { ...current, saving: false } : current)
    }
  }

  // Açılan talebin mevcut yönetici notunu forma yükle (card 453); aynı talep yenilenince yazılanı korur.
  useEffect(() => {
    setManagerNoteDraft(ownManagerNoteText)
    setManagerNoteSaved(false)
    setManagerNoteEditing(false)
    setDetailDueDateEdit(null)
    setMyRequestEditing(false)
    setMyRequestEditDraft(null)
    setMyRequestEditSaving(false)
  }, [detail?.jobId]) // eslint-disable-line react-hooks/exhaustive-deps

  const startMyRequestEdit = () => {
    if (!detail) return
    setDetailDueDateEdit(null)
    setMyRequestEditDraft(buildMyRequestEditDraft(detail, citizenSourceMessage))
    setMyRequestEditing(true)
  }

  const cancelMyRequestEdit = () => {
    setMyRequestEditing(false)
    setMyRequestEditDraft(null)
  }

  const handleSaveMyRequestEdit = async () => {
    if (!detail || !myRequestEditDraft || (!operatorCitizenListEdit && !myRequestEditDraft.title.trim())) return
    setMyRequestEditSaving(true)
    setError(null)
    try {
      // Çağrı kanalı — 10 hane zorunlu; uyarı modal içinde (#6a6d903e).
      // Operatör VT Düzenle vatandaş ad/telefon kilidi (#3597).
      const isPhoneCitizenEdit = !operatorCitizenListEdit && citizenSourceMessage?.channel === 'Phone'
      const nextCitizenName = isPhoneCitizenEdit
        ? (myRequestEditDraft.citizenName.trim() || null)
        : undefined
      const nextCitizenPhoneDigits = isPhoneCitizenEdit
        ? myRequestEditDraft.citizenPhone.replace(/\D/g, '')
        : ''
      if (isPhoneCitizenEdit) {
        if (nextCitizenPhoneDigits.length !== 10) {
          setError(t('settings.citizen.citizenPhoneInvalid', 'Vatandaş telefon numarası 10 haneli olmalıdır.'))
          setMyRequestEditSaving(false)
          return
        }
        if (!nextCitizenPhoneDigits.startsWith('5')) {
          setError(t('settings.citizen.citizenPhoneMustStartWith5', 'Telefon numarası 5 ile başlamalıdır.'))
          setMyRequestEditSaving(false)
          return
        }
        if (!myRequestEditDraft.citizenName.trim()) {
          setError(t('settings.citizen.citizenNameRequired', 'Vatandaş adı zorunludur.'))
          setMyRequestEditSaving(false)
          return
        }
      }
      if (myRequestEditDraft.neighborhood.trim() && !myRequestEditDraft.street.trim()) {
        setError(t('address.streetRequired', 'Mahalle seçildiğinde Cadde / Sokak zorunludur.'))
        setMyRequestEditSaving(false)
        return
      }
      if (myRequestEditDraft.neighborhood.trim() && !myRequestEditDraft.streetNo.trim()) {
        setError(t('address.streetNoRequired', 'Mahalle seçildiğinde No zorunludur.'))
        setMyRequestEditSaving(false)
        return
      }
      const resolvedCoordinates = operatorCitizenListEdit && myRequestEditDraft.coordinates.trim()
        ? await resolveGoogleMapsCoordinatePair(myRequestEditDraft.coordinates)
        : null
      const lockReturnedTitleDescription = operatorCitizenListEdit
        && !isReturnedRequestDetail
        && !canEditSocialTitleDescription
      await api.updateJob(detail.jobId, {
        title: lockReturnedTitleDescription ? detail.title : myRequestEditDraft.title.trim(),
        description: lockReturnedTitleDescription ? (detail.description ?? '') : myRequestEditDraft.description,
        priority: myRequestEditDraft.priority,
        startDateUtc: detail.startDateUtc,
        dueDateUtc: operatorCitizenListEdit
          ? detail.dueDateUtc
          : (myRequestEditDraft.dueDateUtc ? new Date(myRequestEditDraft.dueDateUtc).toISOString() : null),
        latitude: resolvedCoordinates?.latitude ?? detail.latitude,
        longitude: resolvedCoordinates?.longitude ?? detail.longitude,
        isProject: detail.isProject,
        neighborhood: myRequestEditDraft.neighborhood || null,
        street: normalizeTitleCaseField(myRequestEditDraft.street),
        streetNo: myRequestEditDraft.streetNo.trim() || null,
        openAddress: normalizeTitleCaseField(myRequestEditDraft.openAddress),
        ...(operatorCitizenListEdit ? {
          locationMapsUrl: originalGoogleMapsUrl(myRequestEditDraft.coordinates)
            ?? (myRequestEditDraft.coordinates.trim() || ''),
        } : {}),
        ...(isPhoneCitizenEdit ? {
          citizenName: nextCitizenName,
          citizenPhone: nextCitizenPhoneDigits,
        } : {}),
      })
      // Operator/CRM: Talep Etiketi sosyal mesaj kategorisinde saklanır (card #1896 reopen).
      if (citizenSourceMessage?.socialMessageId && (operatorCitizenListEdit || user?.role === 'Operator' || hasCitizenRequestManagerRole(user) || isPhoneCitizenEdit)) {
        const nextCategory = myRequestEditDraft.category.trim() || null
        const phoneHandle = isPhoneCitizenEdit && nextCitizenPhoneDigits.length === 10
          ? `90${nextCitizenPhoneDigits}`
          : citizenSourceMessage.citizenHandle
        await api.updateSocialMessage(citizenSourceMessage.socialMessageId, {
          channel: citizenSourceMessage.channel,
          citizenHandle: phoneHandle,
          content: canEditSocialTitleDescription
            ? myRequestEditDraft.title.trim()
            : (citizenSourceMessage.content?.trim()
              || citizenSourceMessage.citizenHandle?.trim()
              || detail.title?.trim()
              || '—'),
          category: nextCategory || undefined,
        })
        setCitizenSourceMessage(current => current
          ? {
            ...current,
            category: nextCategory,
            ...(isPhoneCitizenEdit ? {
              citizenName: nextCitizenName,
              citizenPhone: nextCitizenPhoneDigits,
              citizenHandle: phoneHandle,
            } : {}),
          }
          : current)
        // Grid Etiket / Çağrı ad-telefon senkron (#1896 / #6a6d903e).
        socialActions?.onMessageUpdated?.({
          socialMessageId: citizenSourceMessage.socialMessageId,
          category: nextCategory,
          ...(isPhoneCitizenEdit ? {
            citizenName: nextCitizenName,
            citizenPhone: nextCitizenPhoneDigits,
            citizenHandle: phoneHandle,
          } : {}),
        })
        invalidateSocialMessages(queryClient, citizenSourceMessage.socialMessageId)
      }
      invalidateJobs(queryClient, detail.jobId)
      invalidateTasks(queryClient, undefined, detail.jobId)
      setMyRequestEditing(false)
      setMyRequestEditDraft(null)
      await refreshDetail()
      await reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setMyRequestEditSaving(false)
    }
  }

  const handleSaveManagerNote = async () => {
    if (!detail) return
    setManagerNoteSaving(true)
    setError(null)
    try {
      await api.setJobManagerNote(detail.jobId, managerNoteDraft.trim() || null)
      invalidateJobs(queryClient, detail.jobId)
      await refreshDetail()
      setManagerNoteSaved(true)
      setManagerNoteEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setManagerNoteSaving(false)
    }
  }

  // Yönetici notunu sil — setJobManagerNote(null) (card #727).
  const handleDeleteManagerNote = async () => {
    if (!detail) return
    setManagerNoteSaving(true)
    setError(null)
    try {
      await api.setJobManagerNote(detail.jobId, null)
      invalidateJobs(queryClient, detail.jobId)
      await refreshDetail()
      setManagerNoteDraft('')
      setManagerNoteSaved(false)
      setManagerNoteEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setManagerNoteSaving(false)
    }
  }

  // Detayı kapatınca, kaldırılan bağımsız "Birime Gelen Talepler" liste sayfasında
  // takılı kalınmaması için bağlama göre ilgili listeye dönülür (card 431).
  const closeDetail = () => {
    setDetail(null)
    setMyRequestEditing(false)
    setMyRequestEditDraft(null)
    if (notificationJobId) {
      onNotificationDetailClose?.()
      return
    }
    if (mode === 'external') {
      const returnToIncoming = incomingReturnStatus === 'overdue'
        || incomingReturnStatus === 'approved'
        || incomingReturnStatus === 'completed'
        || incomingReturnStatus === 'cancelled'
        || incomingReturnStatus === 'all'
        ? `/incoming-requests?kind=all&status=${incomingReturnStatus}`
        : '/incoming-requests?kind=all'
      navigate(
        detailContext === 'social'
          ? '/social'
          : detailContext === 'returned'
            ? '/returned-citizen-requests'
            : returnToIncoming,
        { replace: true },
      )
    }
  }

  useEscapeKey(closeDetail, Boolean(detail && !isMyRequestsView))
  useEscapeKey(() => {
    if (cancelModal) setCancelModal(null)
    else if (forwardModal && !forwardModal.saving) setForwardModal(null)
    else if (returnToOperatorModal && !returnToOperatorModal.saving) setReturnToOperatorModal(null)
    else if (staffAssignModal && !staffAssignModal.saving) setStaffAssignModal(null)
    else if (editModal) setEditModal(null)
  }, Boolean(cancelModal || forwardModal || returnToOperatorModal || staffAssignModal || editModal), 'high')

  // Talep oluştururken opsiyonel olarak girilen adres alanlarını gösterir; veri yoksa boş durum (card 442).
  // Gelen/Giden detayda Taleplerim ile aynı `my-request` adres tipografisi kullanılır.
  const renderJobAddressInfo = (job: JobDetail) => {
    const edevletAddress = job.sourceType === 'EDevlet' ? formatEdevletIncidentAddress(job) : null
    return (
    <AddressDetailFields
      variant={isRequestDetailContext ? 'my-request' : 'default'}
      neighborhood={edevletAddress?.neighborhood ?? job.neighborhood}
      street={edevletAddress?.street ?? job.street}
      streetNo={edevletAddress?.streetNo ?? job.streetNo}
      openAddress={edevletAddress ? edevletAddress.openAddress : job.openAddress}
      coordinates={edevletAddress ? null : displayMapsLink(job.locationMapsUrl, job.latitude, job.longitude)}
      hideCoordinates={Boolean(edevletAddress)}
    />
    )
  }

  const handleDownloadTaskAttachment = async (attachmentId: string, fileName: string) => {
    try {
      const file = await api.downloadAttachment(attachmentId)
      const url = URL.createObjectURL(file)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('attachments.downloadFailed', 'Ek indirilemedi.'))
    }
  }

  const handleCancel = (jobId: string) => {
    const fromList = jobs.find(j => j.jobId === jobId)
    const fromDetail = detail?.jobId === jobId ? detail : null
    const displayNumber = fromList
      ? formatJobDisplayNumber(fromList)
      : fromDetail
        ? formatJobDisplayNumber(fromDetail)
        : undefined
    setCancelModal({ jobId, reason: '', saving: false, displayNumber })
  }

  const handleCancelConfirm = async () => {
    if (!cancelModal || !cancelModal.reason.trim()) return
    setCancelModal(m => m ? { ...m, saving: true } : null)
    try {
      await api.cancelJob(cancelModal.jobId, cancelModal.reason.trim())
      invalidateJobs(queryClient, cancelModal.jobId)
      setCancelModal(null)
      if (isReturnedRequestDetail) {
        onReturnedCancelSuccess?.()
        closeDetail()
      } else {
        await refreshDetail()
        await reload()
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : t('common.error')
      if (!detailOnly) setError(message)
      setCancelModal(m => m ? { ...m, saving: false, error: message } : null)
    }
  }
  const handleApproveOwner = async (jobId: string) => {
    setError(null)
    try {
      const jobDetail = detail?.jobId === jobId ? detail : await api.getJobById(jobId)
      // Birimden Giden Talepler'de birim dışı talep hedef birime gideceği için owner onayı
      // personel atama adımı değildir; personel ataması hedef birim onayında yapılır (card #1540).
      const skipOwnerStaffAssign = isDepartmentOutgoingView && jobDetail.requestType === 'ExternalUnit'
      if (jobDetail.status === 'PendingOwnerApproval' && !skipOwnerStaffAssign) {
        const departmentId = activeDeptId ?? jobDetail.ownerDepartmentId
        const users = await api.getUsers()
        setStaffAssignModal({
          jobId,
          selectedUserIds: [],
          users: users.filter(u => isAssignableDepartmentUser(u, departmentId, user?.userId)),
          saving: false,
          selfRequestedOwnerUserId: getSelfRequestedOwnerUserId(jobDetail),
          approvalRequired: true,
          targetApprovalRequired: false,
          targetDepartmentId: null,
          requiresProjectConfirmation: jobDetail.isProjectCreatorRequested === true,
          showProjectNotice: false,
          projectDecision: null,
        })
        return
      }

      // Birimden Giden + proje: personel atamadan yalnız proje teyidi + onay (card #1799).
      if (jobDetail.status === 'PendingOwnerApproval' && skipOwnerStaffAssign && jobDetail.isProjectCreatorRequested) {
        setStaffAssignModal({
          jobId,
          selectedUserIds: [],
          users: [],
          saving: false,
          selfRequestedOwnerUserId: getSelfRequestedOwnerUserId(jobDetail),
          approvalRequired: true,
          targetApprovalRequired: false,
          targetDepartmentId: null,
          requiresProjectConfirmation: true,
          showProjectNotice: false,
          projectDecision: null,
        })
        return
      }

      if (
        (jobDetail.requestType === 'ExternalUnit' || jobDetail.requestType === 'Citizen')
        && jobDetail.status === 'Active'
        && (jobDetail.tasks?.length ?? 0) === 0
      ) {
        const departmentId = activeDeptId
          ?? jobDetail.departments.find(department => department.role === 'Target')?.departmentId
          ?? jobDetail.ownerDepartmentId
        const users = await api.getUsers()
        setStaffAssignModal({
          jobId,
          selectedUserIds: [],
          users: users.filter(u => isAssignableDepartmentUser(u, departmentId, user?.userId)),
          saving: false,
          selfRequestedOwnerUserId: getSelfRequestedOwnerUserId(jobDetail),
          approvalRequired: false,
          targetApprovalRequired: false,
          targetDepartmentId: null,
          requiresProjectConfirmation: false,
          showProjectNotice: jobDetail.isProject === true,
          projectDecision: null,
        })
        return
      }

      setConfirmDialog({
        title: isDepartmentOutgoingView ? 'Birimden Giden Talep' : undefined,
        titleCompact: isDepartmentOutgoingView,
        titleDivider: isDepartmentOutgoingView,
        message: t('jobs.approveOwnerConfirm', 'Bu talebi onaylamak istediğinizden emin misiniz?'),
        variant: 'primary',
        confirmLabel: t('common.approve', 'Onayla'),
        onConfirm: async () => {
          setError(null)
          try {
            await api.approveJobOwner(jobId)
            invalidateJobs(queryClient, jobId)
            emitPageToast(t('jobs.actions.approveSuccess', 'Talep onaylandı.'))
            await refreshDetail()
            await reload()
          } catch (err) {
            setError(err instanceof Error ? err.message : t('common.error'))
          }
        },
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    }
  }

  const handleApproveTarget = async (jobId: string, departmentId: string) => {
    setError(null)
    try {
      const jobDetail = detail?.jobId === jobId ? detail : await api.getJobById(jobId)
      const users = await api.getUsers()
      setStaffAssignModal({
        jobId,
        selectedUserIds: [],
        users: users.filter(u => isAssignableDepartmentUser(u, departmentId, user?.userId)),
        saving: false,
        selfRequestedOwnerUserId: getSelfRequestedOwnerUserId(jobDetail),
        approvalRequired: false,
        targetApprovalRequired: true,
        targetDepartmentId: departmentId,
        requiresProjectConfirmation: false,
        showProjectNotice: jobDetail.isProject === true,
        projectDecision: null,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    }
  }

  const openForwardModal = () => {
    if (!detail) return
    setError(null)
    setForwardModal({ jobId: detail.jobId, departmentId: '', note: '', saving: false, error: null, mode: 'incoming' })
  }

  const openReturnedForwardModal = () => {
    if (!detail) return
    setError(null)
    setForwardModal({ jobId: detail.jobId, departmentId: '', note: '', saving: false, error: null, mode: 'returned' })
  }

  const handleForwardConfirm = async () => {
    if (!forwardModal || !forwardModal.departmentId || !forwardModal.note.trim()) return
    setForwardModal(current => (current ? { ...current, saving: true, error: null } : current))
    try {
      if (forwardModal.mode === 'returned') {
        await api.forwardReturnedCitizenRequest(forwardModal.jobId, forwardModal.departmentId, forwardModal.note.trim())
      } else {
        await api.forwardJobTarget(forwardModal.jobId, forwardModal.departmentId, forwardModal.note.trim())
      }
      invalidateJobs(queryClient, forwardModal.jobId)
      setForwardModal(null)
      emitPageToast(t('jobs.actions.forwardSuccess', 'Talep yönlendirildi.'))
      if (forwardModal.mode === 'returned') {
        onReturnedForwardSuccess?.()
      }
      closeDetail()
    } catch (err) {
      const message = err instanceof Error ? err.message : t('common.error')
      if (!detailOnly) setError(message)
      setForwardModal(current => (current ? { ...current, saving: false, error: message } : current))
    }
  }

  const openReturnToOperatorModal = () => {
    if (!detail || !returnToOperatorDepartmentId) return
    setError(null)
    setReturnToOperatorModal({
      jobId: detail.jobId,
      departmentId: returnToOperatorDepartmentId,
      reason: '',
      saving: false,
      error: null,
      displayNumber: isCitizenRequestDetail
        ? formatCitizenRequestNumber(citizenSourceMessage ?? {
            citizenRequestNumber: detail.citizenRequestNumber,
            citizenRequestNumberYear: detail.citizenRequestNumberYear,
            createdAtUtc: detail.createdAtUtc,
          }, locale)
        : formatJobDisplayNumber(detail),
    })
  }

  const handleReturnToOperatorConfirm = async () => {
    if (!returnToOperatorModal || !returnToOperatorModal.reason.trim()) return
    setReturnToOperatorModal(current => (current ? { ...current, saving: true, error: null } : current))
    try {
      await api.returnCitizenRequestToOperator(
        returnToOperatorModal.jobId,
        returnToOperatorModal.departmentId,
        returnToOperatorModal.reason.trim(),
      )
      invalidateJobs(queryClient, returnToOperatorModal.jobId)
      setReturnToOperatorModal(null)
      emitPageToast(t('jobs.actions.returnToOperatorSuccess', 'Talep operatöre iade edildi.'))
      closeDetail()
    } catch (err) {
      const message = err instanceof Error ? err.message : t('common.error')
      if (!detailOnly) setError(message)
      setReturnToOperatorModal(current => (current ? { ...current, saving: false, error: message } : current))
    }
  }

  const openPlanConfirm = (job: JobDetail) => {
    const number = isCitizenRequestJob(job)
      ? formatCitizenRequestNumber({
          citizenRequestNumber: job.citizenRequestNumber,
          citizenRequestNumberYear: job.citizenRequestNumberYear,
          createdAtUtc: job.createdAtUtc,
        }, locale)
      : formatJobDisplayNumber(job)
    setConfirmDialog({
      title: t('jobs.actions.plan', 'Plana Al'),
      titleDivider: true,
      message: (
        <>
          <span className="font-semibold text-[#d4a017]">{number}</span>
          {' '}
          {t('jobs.actions.planConfirmBody', 'numaralı talebi "Plana Alındı" durumuna almayı onaylayınız.')}
          {isCitizenRequestJob(job) ? (
            <span className="mt-2 block">
              {t('jobs.actions.planConfirmCitizenNotice', 'Bu işlem sonrasında vatandaşımıza iletilmek üzere otomatik mesaj gönderilecektir.')}
            </span>
          ) : null}
        </>
      ),
      confirmLabel: t('common.approve', 'Onayla'),
      cancelLabel: t('common.cancel', 'Vazgeç'),
      variant: 'primary',
      onConfirm: async () => {
        try {
          await api.planJob(job.jobId)
          invalidateJobs(queryClient, job.jobId)
          emitPageToast(t('jobs.actions.planSuccess', 'Talep plana alındı.'))
          const plannedAtUtc = new Date().toISOString()
          setDetail(current => current?.jobId === job.jobId
            ? {
                ...current,
                plannedAtUtc,
                planRecordedAtUtc: current.planRecordedAtUtc ?? plannedAtUtc,
                plannedByDisplayName: user?.displayName?.trim() || current.plannedByDisplayName,
              }
            : current)
          void api.getJobById(job.jobId).then(fresh => {
            setDetail(current => current?.jobId === fresh.jobId ? fresh : current)
          }).catch(() => undefined)
          if (!detailOnly) void reload()
          onDetailMutated?.()
        } catch (err) {
          const message = err instanceof Error ? err.message : t('common.error')
          setError(message)
        }
      },
    })
  }

  const handleStaffAssignConfirm = async () => {
    if (!staffAssignModal) return
    const { jobId, selectedUserIds, approvalRequired, targetApprovalRequired, targetDepartmentId, requiresProjectConfirmation, projectDecision } = staffAssignModal
    if (requiresProjectConfirmation && projectDecision === null) {
      setError(t('jobs.projectConfirmationRequired', 'Proje niteliği onayı zorunludur.'))
      return
    }
    setStaffAssignModal(current => current ? { ...current, saving: true } : null)
    try {
      if (approvalRequired) {
        await api.approveJobOwner(jobId, null, requiresProjectConfirmation ? projectDecision : null)
        invalidateJobs(queryClient, jobId)
      }
      if (targetApprovalRequired && targetDepartmentId) {
        await api.approveJobTarget(jobId, targetDepartmentId)
        invalidateJobs(queryClient, jobId)
      }
      if (selectedUserIds.length > 0) {
        const jobDetail = await api.getJobById(jobId)
        const taskIds = jobDetail.tasks.map(task => task.taskId)
        const selectedUserId = isIncomingRequestDetail ? selectedUserIds[0] : null
        if (isIncomingRequestDetail && selectedUserId) {
          if (taskIds.length === 0) {
            await api.createTask({
              jobId,
              title: jobDetail.title,
              description: jobDetail.description,
              priority: jobDetail.priority,
              startDateUtc: jobDetail.startDateUtc,
              dueDateUtc: null,
              assignedDepartmentId: activeDeptId ?? undefined,
              assignedUserId: selectedUserId,
            })
          } else {
            await Promise.all(
              taskIds.map(taskId => api.assignTask(taskId, undefined, selectedUserId))
            )
          }
        } else if (!isIncomingRequestDetail) {
          if (taskIds.length === 0) {
            await Promise.all(
              selectedUserIds.map(userId =>
                api.createTask({
                  jobId,
                  title: jobDetail.title,
                  description: jobDetail.description,
                  priority: jobDetail.priority,
                  startDateUtc: jobDetail.startDateUtc,
                  dueDateUtc: null,
                  assignedUserId: userId,
                })
              )
            )
          } else {
            await Promise.all(
              taskIds.map((taskId, index) =>
                api.assignTask(taskId, undefined, selectedUserIds[index % selectedUserIds.length])
              )
            )
          }
        }
        invalidateTasks(queryClient, undefined, jobId)
      }
      setStaffAssignModal(null)
      emitPageToast(t('jobs.actions.approveSuccess', 'Talep onaylandı.'))
      await refreshDetail()
      await reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
      setStaffAssignModal(current => current ? { ...current, saving: false } : null)
    }
  }

  const handleApproveIncomingCloseDetail = (taskId: string) => {
    setConfirmDialog({
      message: t('tasks.approveCloseConfirm', 'Bu görevi tamamlandı olarak onaylamak istediğinizden emin misiniz?'),
      variant: 'primary',
      confirmLabel: t('common.approve', 'Onayla'),
      onConfirm: async () => {
        setError(null)
        try {
          await api.approveTaskClose(taskId)
          invalidateTasks(queryClient, taskId, detail?.jobId)
          if (detail) invalidateJobs(queryClient, detail.jobId)
          emitPageToast(t('tasks.actions.approveCloseSuccess', 'Görev kapatma onaylandı.'))
          await refreshDetail()
        } catch (err) {
          setError(err instanceof Error ? err.message : t('common.error'))
        }
      },
    })
  }

  const handleDelete = (jobId: string) => {
    setConfirmDialog({
      message: t('jobs.deleteConfirm', 'Bu iş kaydı kalıcı olarak silinecek. Emin misiniz?'),
      variant: 'destructive',
      onConfirm: async () => {
        try {
          await api.deleteJob(jobId)
          invalidateJobs(queryClient, jobId)
          if (detail?.jobId === jobId) setDetail(null)
          await reload()
        } catch (err) {
          setError(err instanceof Error ? err.message : t('common.error'))
        }
      },
    })
  }

  const openEditModal = async (job: JobSummary | JobDetail) => {
    const editableJob = 'description' in job ? job : await api.getJobById(job.jobId)
    setEditModal({
      jobId: editableJob.jobId,
      title: editableJob.title,
      description: editableJob.description ?? '',
      priority: editableJob.priority,
      startDateUtc: toDateTimePickerValue(editableJob.startDateUtc),
      dueDateUtc: toDateTimePickerValue(editableJob.dueDateUtc),
    })
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editModal) return
    setEditSaving(true)
    try {
      await api.updateJob(editModal.jobId, {
        title: editModal.title,
        description: editModal.description,
        priority: editModal.priority,
        startDateUtc: editModal.startDateUtc ? new Date(editModal.startDateUtc).toISOString() : null,
        dueDateUtc: editModal.dueDateUtc ? new Date(editModal.dueDateUtc).toISOString() : null,
      })
      invalidateJobs(queryClient, editModal.jobId)
      setEditModal(null)
      await reload()
      if (detail?.jobId === editModal.jobId) await refreshDetail()
    } finally {
      setEditSaving(false)
    }
  }

  const renderJobDepartments = (job: JobSummary) => {
    const departmentsForJob = sortJobDepartments(job.departments ?? [])
    const owner = departmentsForJob.find(department => department.role === 'Owner')
    const related = departmentsForJob.filter(department => department.role !== 'Owner')
    const visibleRelated = related.slice(0, 3)
    const hiddenRelatedCount = related.length - visibleRelated.length
    const ownerName = owner?.departmentName ?? job.ownerDepartmentName ?? '—'

    return (
      <div className="min-w-[14rem] max-w-[24rem] space-y-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-[0.68rem] font-bold uppercase tracking-wide text-slate-500">{t('jobs.roles.Owner')}</span>
          <span className="truncate font-semibold text-slate-950" title={ownerName}>{ownerName}</span>
        </div>
        {related.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {visibleRelated.map(department => {
              const roleLabel = t(`jobs.roles.${department.role}`, department.role)
              const departmentName = department.departmentName ?? '—'
              const label = `${roleLabel}: ${departmentName}`
              return (
                <StatusPill key={department.jobDepartmentId} tone={getDepartmentRoleTone(department.role)} title={label} className="max-w-[11rem]">
                  <span className="truncate">{label}</span>
                </StatusPill>
              )
            })}
            {hiddenRelatedCount > 0 ? (
              <StatusPill tone="neutral">{t('jobs.departmentsMore', { count: hiddenRelatedCount, defaultValue: '+{{count}} müdürlük' })}</StatusPill>
            ) : null}
          </div>
        ) : null}
      </div>
    )
  }

  const renderOutgoingDestination = (job: JobSummary) => {
    const targetDepartments = getTargetJobDepartments(job)
    if (targetDepartments.length === 0) {
      // Birim içi talep: müdürlük üstte, görevin atandığı personel altında.
      return (
        <div className="text-center">
          <div className="font-medium text-slate-700">{job.ownerDepartmentName ?? '—'}</div>
          {job.assignedUserDisplayName ? (
            <div className="grid-stack-secondary text-sm font-semibold text-slate-500">{job.assignedUserDisplayName}</div>
          ) : null}
        </div>
      )
    }

    const visibleTargets = targetDepartments.slice(0, 3)
    const hiddenTargetCount = targetDepartments.length - visibleTargets.length
    const enlargeExternal = job.requestType === 'ExternalUnit'
    return (
      <div className="mx-auto flex min-w-[11rem] max-w-[22rem] flex-col items-center gap-1">
        <div className="flex flex-wrap justify-center gap-1.5">
          {visibleTargets.map(department => (
            <StatusPill
              key={department.jobDepartmentId}
              tone="success"
              className={enlargeExternal
                ? 'framed-department-pill max-w-[13rem] px-2.5 py-1 text-[0.78rem] font-semibold'
                : 'framed-department-pill max-w-[11rem] px-2.5 py-1 text-[0.76rem]'}
            >
              <span className="truncate">{department.departmentName ?? '—'}</span>
            </StatusPill>
          ))}
          {hiddenTargetCount > 0 ? (
            <StatusPill tone="neutral" className="px-2.5 py-1 text-[0.76rem]">{t('jobs.departmentsMore', { count: hiddenTargetCount, defaultValue: '+{{count}} müdürlük' })}</StatusPill>
          ) : null}
        </div>
        {/* Dış birimde atanmış personel çerçeve altında (card #r449). */}
        {enlargeExternal && job.assignedUserDisplayName ? (
          <div className="grid-stack-secondary text-sm font-semibold text-slate-500">{job.assignedUserDisplayName}</div>
        ) : null}
      </div>
    )
  }

  const hideMyRequestDetailEdit = isMyRequestsView && (currentMyRequestsView === 'in-progress' || currentMyRequestsView === 'completed')
  // Başkanlık her bekleyen talebi düzenler. Diğer üst düzey yöneticiler, hedef birim
  // yöneticisi henüz onaylamamış birim dışı talebin başlığında Düzenle görür (#6ad48cb7).
  const canReporterEditPendingTarget = detail != null
    && isReporter
    && currentMyRequestsView === 'pending'
    && detail.requestType === 'ExternalUnit'
    && !hasRealTargetDecision(detail)
  const canReporterEditMyRequest = (isPresidencyReporter && currentMyRequestsView === 'pending') || canReporterEditPendingTarget
  const canEditMyRequestDetailJob = detail != null && (
    canReporterEditMyRequest
    || canOperatorEditPendingExternalJob(user?.role, { ...detail, taskCount: detail.tasks?.length ?? 0 })
    || isPreApprovalStatus(detail.status)
    || (isManagerLike && (
      (detail.requestType === 'ExternalUnit' && detail.status === 'PendingExternalApproval')
      || (detail.requestType === 'InternalUnit' && detail.status === 'Active')
      || (detail.status === 'Active' && (detail.tasks?.length ?? 0) === 0)
    ))
  )
  const canPresidencyEditMyRequestAttachments = isPresidencyReporter && isMyRequestsView
    && (currentMyRequestsView === 'pending' || currentMyRequestsView === 'in-progress' || currentMyRequestsView === 'overdue')
  const canEditMyRequestAttachments = detail != null && (
    (isPreApprovalStatus(detail.status) && isMyRequestsView)
    || canPresidencyEditMyRequestAttachments
  )
  const isTerminalMyRequestStatus = detail != null && (detail.status === 'Completed' || detail.status === 'Cancelled' || detail.status === 'Rejected')
  const showMyRequestAttachmentLockNotice = detail != null && !canEditMyRequestAttachments && isTerminalMyRequestStatus
  const myRequestAttachmentLockText = detail?.status === 'Completed'
    ? t('attachments.lockedCompletedRequest', 'Talep tamamlandığı için sonradan Ek/Fotoğraf eklenemez.')
    : (detail?.status === 'Cancelled' || detail?.status === 'Rejected')
      ? t('attachments.lockedCancelled', 'Talep iptal edildiği için sonradan Ek/Fotoğraf eklenemez.')
      : t('attachments.lockedApproved', 'Talep onaylandığı için sonradan Ek/Fotoğraf eklenemez.')
  const myRequestStatusLabel = detail != null ? (
    formatOpenPlannedStatusLabel(t, { ...detail, taskCount: detail.tasks?.length ?? 0 }, shouldShowJobOverdueLabel(detail))
      ?? (isCitizenRequestDetail
      ? getCitizenRequestDetailStatusLabel(t, detail)
      : getExternalUnitOwnerDisplayStatus(t, detail)
        ?? (detail.status === 'Active'
          ? (detail.dueDateUtc != null && new Date(detail.dueDateUtc).getTime() < Date.now()
            ? formatOverdueInProgressStatus(t)
            : t('jobs.statusLabel.inProgress', 'Yapılmakta'))
          : detail.status === 'Completed'
            ? t('jobs.statusLabel.completed', 'Tamamlanan')
            : getJobStatusLabel(t, detail.status)))
  ) : null
  const myRequestStatusNoteContent = null
  const myRequestStatusContent = detail != null ? (
    <>
      {myRequestStatusLabel}
    </>
  ) : null

  return (
    <div className={detailOnly ? 'hidden' : 'page-stack desktop-page-shell'}>
      <header className="sticky-page-header">
        <div className="page-header-row">
          <div className="space-y-1">
            {/* Banner ilk satır = seçili sekme metni (card #1700; Taleplerim/Gelen ile aynı kalıp). */}
            <div className="page-kicker">{isMyRequestsView ? currentMyRequestsViewLabel : isDepartmentOutgoingView ? currentDepartmentOutgoingViewLabel : scopeLabel}</div>
            <h1 className="page-title">{isMyRequestsView ? t('nav.myRequests', 'Taleplerim') : isDepartmentOutgoingView ? t('nav.outgoingRequests', 'Birimden Giden Talepler') : t('nav.jobs', 'Birime Gelen Talepler')}</h1>
            <p className="page-subtitle">
              {isMyRequestsView
                ? t('jobs.myRequestsSubtitle', 'Oluşturduğunuz talepleri durumlarına göre takip edin.')
                : isDepartmentOutgoingView
                  ? t('jobs.outgoingSubtitle', 'Biriminizden diğer birimlere gönderilen talepleri durumlarına göre takip edin.')
                  : t('jobs.subtitle', 'Birim dışı gelen talepleri izleyin ve görevleri takip edin.')}
            </p>
          </div>
          <div className="ml-auto mt-auto shrink-0">
            <ScopeChipFilters
              searchText={searchText}
              addressSearch={addressSearch}
              onAddressSearch={setAddressSearch}
              filterFrom={filterFrom}
              filterTo={filterTo}
              onSearch={setSearchText}
              onFromChange={setFilterFrom}
              onToChange={setFilterTo}
            />
          </div>
        </div>
      </header>

      {isMyRequestsView ? (
        <nav className="scope-chips" aria-label={t('nav.myRequests', 'Taleplerim')}>
          {myRequestViews.map(view => {
            const isDisabledExternalPending = isManagerLike
              && currentRequestFlowFilter === 'internal'
              && view.value === 'external-pending'
            // Standart kullanıcı "Onaylanan/Yapılmakta Taleplerim" → mavi (card #1698).
            const chipColorClass = !isManagerLike && !isReporter && view.value === 'approved'
              ? 'scope-chip--in-progress'
              : getScopeChipColorClass(view.value)
            return (
              <ScopeChipButton
                key={view.value}
                type="button"
                className={`scope-chip ${chipColorClass}${view.value === currentMyRequestsView ? ' active' : ''}`}
                badgeCount={view.value === 'overdue' ? myRequestsOverdueCount : view.value === 'planned' ? myRequestsPlannedCount : 0}
                disabled={isDisabledExternalPending}
                onClick={() => setMyRequestsView(view.value)}
              >
                {shortenBannerChipLabel(t(view.labelKey))}
              </ScopeChipButton>
            )
          })}
          {showRequestFlowFilters ? (
            <>
              <span className="scope-chip-divider" aria-hidden="true">|</span>
              {REQUEST_FLOW_FILTERS.map(filter => (
                <button
                  key={filter.value}
                  type="button"
                  className={`scope-chip scope-chip--${filter.value}${filter.value === currentRequestFlowFilter ? ' active' : ''}`}
                  onClick={() => setRequestFlowFilter(filter.value)}
                >
                  {t(filter.labelKey)}
                </button>
              ))}
            </>
          ) : null}
          {isReporter ? (
            <>
              <span className="scope-chip-divider" aria-hidden="true">|</span>
              <SingleSelectDropdown
                forceDown
                searchable
                className="w-52 shrink-0"
                triggerClassName="h-[1.95rem] min-h-0 min-w-52 py-1 text-xs"
                menuClassName="reporter-my-requests-department-menu"
                placeholder={t('jobs.allUnits', 'Tüm Birimler')}
                searchPlaceholder={t('common.search', 'Ara...')}
                options={[
                  { value: '', label: t('jobs.allUnits', 'Tüm Birimler') },
                  ...departments
                    .filter(department => department.departmentId !== user?.departmentId)
                    .map(department => ({ value: department.departmentId, label: department.name })),
                ]}
                value={reporterDepartmentId}
                onChange={setReporterDepartment}
              />
            </>
          ) : null}
          <ClearPieFilterLink hasColumnFilters={hasActiveJobColumnFilters} onClearColumnFilters={clearJobFilters} />
        </nav>
      ) : isDepartmentOutgoingView ? (
        <nav className="scope-chips" aria-label={t('nav.outgoingRequests', 'Birimden Giden Talepler')}>
          {DEPARTMENT_OUTGOING_VIEWS.map(view => (
            <ScopeChipButton
              key={view.value}
              type="button"
              className={`scope-chip ${getScopeChipColorClass(view.value)}${view.value === currentDepartmentOutgoingView ? ' active' : ''}`}
              badgeCount={view.value === 'overdue' ? outgoingOverdueCount : view.value === 'planned' ? outgoingPlannedCount : 0}
              onClick={() => setDepartmentOutgoingView(view.value)}
            >
              {shortenBannerChipLabel(t(view.labelKey))}
            </ScopeChipButton>
          ))}
          <ClearPieFilterLink hasColumnFilters={hasActiveJobColumnFilters} onClearColumnFilters={clearJobFilters} />
        </nav>
      ) : !fixedScope ? (
        <nav className="scope-chips">
          {EXTERNAL_SCOPES.map(s => (
            <button
              key={s.value}
              type="button"
              className={`scope-chip${s.value === scope ? ' active' : ''}`}
              onClick={() => setSearchParams({ scope: s.value })}
            >
              {t(s.labelKey, s.value)}
            </button>
          ))}
          <ClearPieFilterLink hasColumnFilters={hasActiveJobColumnFilters} onClearColumnFilters={clearJobFilters} />
        </nav>
      ) : null}

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="loading">{t('common.loading')}</div>
      ) : (
        <section className="section-card desktop-page-fill">
          <div className="table-wrap desktop-panel-scroll">
            <table className={`data-table jobs-table${isMyRequestsView || isDepartmentOutgoingView ? ' my-requests-table' : ''}${isMyRequestsView || isDepartmentOutgoingView ? ' data-table--zebra' : ''}`}>
              {(isMyRequestsView || isDepartmentOutgoingView) && (
                <colgroup>
                  <col className="grid-col-row-no" />
                  <col className="grid-col-request-no" />
                  <col className="grid-col-date" />
                  {showDepartmentOutgoingCreatedBy && <col className="grid-col-created-by" />}
                  <col className="grid-col-title" />
                  {destinationBeforeOwner && <col className="grid-col-destination" />}
                  {showTaskOwnerColumn && <col className="grid-col-task-owner" />}
                  {!destinationBeforeOwner && <col className="grid-col-destination" />}
                  {showJobsGridStatusColumn && <col className="grid-col-status" />}
                  {!hideJobsDueDateColumn && <col className="grid-col-due" />}
                  {(isMyRequestsView || isDepartmentOutgoingView) && activeJobView === 'approved' && <col className="grid-col-status-date" />}
                  {(isMyRequestsView || isDepartmentOutgoingView) && activeJobView === 'completed' && <col className="grid-col-status-date" />}
                  {(isMyRequestsView || isDepartmentOutgoingView) && activeJobView === 'rejected' && <col className="grid-col-status-date" />}
                  <col className="grid-col-actions" />
                </colgroup>
              )}
              <thead>
                <tr>
                  <th className="w-10 text-center">{t('common.rowNo', 'Sıra')}</th>
                  {(isMyRequestsView || isDepartmentOutgoingView) && <FilterableTh filterKey="jobNumber" filterValue={jobFilters['jobNumber'] ?? ''} onFilter={setJobFilter} sortKey="jobNumber" currentSortKey={jobsSortKey} sortDir={jobsSortDir} onSort={toggleJobsSort}>{t('jobs.columns.requestNo', 'Talep No')}</FilterableTh>}
                  {(isMyRequestsView || isDepartmentOutgoingView) && <FilterableTh filterKey="createdAtUtc" filterValue={jobFilters['createdAtUtc'] ?? ''} onFilter={setJobFilter} sortKey="createdAtUtc" currentSortKey={jobsSortKey} sortDir={jobsSortDir} onSort={toggleJobsSort}>{t('jobs.columns.requestDate', 'Talep Tarihi')}</FilterableTh>}
                  {showDepartmentOutgoingCreatedBy && <FilterableTh filterKey="createdByDisplayName" filterValue={jobFilters['createdByDisplayName'] ?? ''} onFilter={setJobFilter} sortKey="createdByDisplayName" currentSortKey={jobsSortKey} sortDir={jobsSortDir} onSort={toggleJobsSort}>{t('jobs.columns.createdBy', 'Oluşturan')}</FilterableTh>}
                  <FilterableTh filterKey="title" filterValue={jobFilters['title'] ?? ''} onFilter={setJobFilter} sortKey="title" currentSortKey={jobsSortKey} sortDir={jobsSortDir} onSort={toggleJobsSort}>{t('jobs.columns.title')}</FilterableTh>
                  {destinationBeforeOwner && (
                    <FilterableTh filterKey="destinationText" filterValue={jobFilters['destinationText'] ?? ''} onFilter={setJobFilter} sortKey="destinationText" currentSortKey={jobsSortKey} sortDir={jobsSortDir} onSort={toggleJobsSort}>{t('jobs.columns.destination', 'Gittiği Yer')}</FilterableTh>
                  )}
                  {showTaskOwnerColumn && <FilterableTh filterKey="assignedUserDisplayName" filterValue={jobFilters['assignedUserDisplayName'] ?? ''} onFilter={setJobFilter} sortKey="assignedUserDisplayName" currentSortKey={jobsSortKey} sortDir={jobsSortDir} onSort={toggleJobsSort}>{t('tasks.columns.owner', 'Görev Sahibi')}</FilterableTh>}
                  {(isMyRequestsView || isDepartmentOutgoingView)
                    ? (!destinationBeforeOwner
                      ? <FilterableTh filterKey="destinationText" filterValue={jobFilters['destinationText'] ?? ''} onFilter={setJobFilter} sortKey="destinationText" currentSortKey={jobsSortKey} sortDir={jobsSortDir} onSort={toggleJobsSort}>{t('jobs.columns.destination', 'Gittiği Yer')}</FilterableTh>
                      : null)
                    : <th>{t('jobs.columns.departments')}</th>
                  }
                  {!(isMyRequestsView || isDepartmentOutgoingView) && <FilterableTh filterKey="priority" filterValue={jobFilters['priority'] ?? ''} onFilter={setJobFilter} sortKey="priority" currentSortKey={jobsSortKey} sortDir={jobsSortDir} onSort={toggleJobsSort}>{t('jobs.columns.priority')}</FilterableTh>}
                  {!isMyRequestsView && !isDepartmentOutgoingView && <th>{t('jobs.columns.project', 'Proje mi')}</th>}
                  {!isMyRequestsView && !isDepartmentOutgoingView && <th>{t('jobs.columns.taskCount')}</th>}
                  {showJobsGridStatusColumn && <FilterableTh filterKey="status" filterValue={jobFilters['status'] ?? ''} onFilter={setJobFilter} sortKey="statusSortText" currentSortKey={jobsSortKey} sortDir={jobsSortDir} onSort={toggleJobsSort}>{t('jobs.columns.status', 'Durum')}</FilterableTh>}
                  {!hideJobsDueDateColumn && <FilterableTh filterKey="dueDateUtc" filterValue={jobFilters['dueDateUtc'] ?? ''} onFilter={setJobFilter} sortKey="dueDateUtc" currentSortKey={jobsSortKey} sortDir={jobsSortDir} onSort={toggleJobsSort}>{t('jobs.columns.dueDate')}</FilterableTh>}
                  {(isMyRequestsView || isDepartmentOutgoingView) && activeJobView === 'approved' && <FilterableTh filterKey="ownerDecidedAtUtc" filterValue={jobFilters['ownerDecidedAtUtc'] ?? ''} onFilter={setJobFilter} sortKey="ownerDecidedAtUtc" currentSortKey={jobsSortKey} sortDir={jobsSortDir} onSort={toggleJobsSort}>{t('jobs.columns.approvedAt', 'Onay Tarihi')}</FilterableTh>}
                  {(isMyRequestsView || isDepartmentOutgoingView) && activeJobView === 'completed' && <FilterableTh filterKey="completedAtUtc" filterValue={jobFilters['completedAtUtc'] ?? ''} onFilter={setJobFilter} sortKey="completedAtUtc" currentSortKey={jobsSortKey} sortDir={jobsSortDir} onSort={toggleJobsSort}>{t('jobs.columns.completedAt', 'Tamamlanma Tarihi')}</FilterableTh>}
                  {(isMyRequestsView || isDepartmentOutgoingView) && activeJobView === 'rejected' && <FilterableTh filterKey="updatedAtUtc" filterValue={jobFilters['updatedAtUtc'] ?? ''} onFilter={setJobFilter} sortKey="updatedAtUtc" currentSortKey={jobsSortKey} sortDir={jobsSortDir} onSort={toggleJobsSort}>{t('jobs.columns.cancelledAt', 'İptal Tarihi')}</FilterableTh>}
                  <th>{t('jobs.columns.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {pagedJobs.length === 0 && (
                  <TableEmptyStateRows
                    columnCount={jobsTableColumnCount}
                    message={
                      isMyRequestsView
                        ? t('jobs.myViews.empty', { view: currentMyRequestsViewLabel, defaultValue: `${currentMyRequestsViewLabel} bulunmuyor` })
                        : isDepartmentOutgoingView
                          ? currentDepartmentOutgoingView === 'pending'
                            ? t('jobs.outgoingViews.emptyPending', 'Birimden gidecek talep bulunmuyor')
                            : t('jobs.outgoingViews.empty', { view: currentDepartmentOutgoingViewLabel, defaultValue: `${currentDepartmentOutgoingViewLabel} bulunmuyor` })
                          : t('jobs.empty')
                    }
                  />
                )}
                {pagedJobs.map((job, index) => {
                  const isOutgoingTargetApproved = isDepartmentOutgoingView &&
                    job.departments.some(d => d.role === 'Target' && d.approvalStatus === 'Approved')
                  // Reporter kendi Taleplerim gridinde kendi taleplerini turuncu görmez (card #1346).
                  const isReporterJob = isReporterCreated(job.createdByRoleCode) && !(isMyRequestsView && isReporter)
                  const reporterNumberClass = isReporterJob && hasConcreteNumberDisplay(formatJobDisplayNumber(job))
                    ? reporterGridValueClass(true)
                    : ''
                  // Ek süre işaretleri: aktif talepte Son Tarih, tamamlanmışta Tamamlanma Tarihi,
                  // iptalde İptal Tarihi altında; Tüm görünümünde terminal satırda Durum altında
                  // (görev gridindeki ile aynı kural — cards #1385/#1388).
                  const isTerminalJob = job.status === 'Completed' || job.status === 'Cancelled' || job.status === 'Rejected'
                  const jobExtraTimeMarkers = (
                    <GridExtraTimeMarkers
                      hasPending={job.hasPendingExtraTimeRequest}
                      lastDecision={job.lastExtraTimeRequestDecision}
                    />
                  )
                  return (
                  <tr key={job.jobId}>
                    <td className="text-center text-xs font-bold text-slate-400 tabular-nums">{(jobsPage - 1) * jobsPageSize + index + 1}</td>
                    {(isMyRequestsView || isDepartmentOutgoingView) && (
                    <td className="table-number-cell font-mono text-xs text-slate-500">
                      <div className={`table-number-cell__value ${reporterNumberClass}`}>{formatJobDisplayNumber(job)}</div>
                      {shouldShowGridPrioritySubline(job.priority) ? (
                        <div className={`table-number-cell__priority font-sans font-bold ${getPriorityColorClass(job.priority)}`}>Öncelik:{getPriorityLabel(t, job.priority)}</div>
                      ) : null}
                    </td>
                    )}
                    {(isMyRequestsView || isDepartmentOutgoingView) && (
                      <td>
                        <DateCell value={job.createdAtUtc ?? null} locale={locale} highlight={isReporterJob && Boolean(job.createdAtUtc)} />
                        {/* Bugün oluşturulan talepler: Talep Tarihi altında yanıp sönen "Yeni"
                            (card #1668; terminal durumda gizlenir — Görevlerim #606 ile aynı). */}
                        {!isTerminalJob && isCreatedToday(job.createdAtUtc) && (
                          <div className="task-new-badge">{t('tasks.badges.new', 'Yeni')}</div>
                        )}
                      </td>
                    )}
                    {showDepartmentOutgoingCreatedBy && <td><EmptyCell value={job.createdByDisplayName} /></td>}
                    <td className="font-semibold"><TruncatedText text={job.title} className={`cell-title ${isReporterJob ? 'text-[#f97316]' : ''}`} /></td>
                    {destinationBeforeOwner && (
                      <td>
                        {renderOutgoingDestination(job)}
                      </td>
                    )}
                    {showTaskOwnerColumn && <td><EmptyCell value={job.assignedUserDisplayName} /></td>}
                    {!destinationBeforeOwner && (
                      <td>
                        {isMyRequestsView || isDepartmentOutgoingView ? (
                          renderOutgoingDestination(job)
                        ) : renderJobDepartments(job)}
                      </td>
                    )}
                    {!(isMyRequestsView || isDepartmentOutgoingView) && <td>{getPriorityLabel(t, job.priority)}</td>}
                    {!isMyRequestsView && !isDepartmentOutgoingView && (
                      <td><JobProjectValue job={job} t={t} /></td>
                    )}
                    {!isMyRequestsView && !isDepartmentOutgoingView && <td>{job.taskCount}</td>}
                    {showJobsGridStatusColumn && (() => {
                      const statusDate = isCitizenRequestJob(job)
                        ? getCitizenGridStatusDateUtc(job)
                        : getUnitGridStatusDateUtc(job)
                      return (
                        <td>
                          <StatusPill className={`${getJobGridStatusPillClass(job)}${isDepartmentOutgoingView && activeJobView === 'overdue' ? ' status-pill--outgoing-overdue' : ''}`}>
                            <GridStatusLabel
                              t={t}
                              label={getJobDisplayStatus(t, job)}
                              overdueSubline={
                                (isOpenPlannedJob(job) && shouldShowJobOverdueLabel(job))
                                || (isCitizenRequestJob(job) && isCitizenProcessingReceivedOverdue(job))
                                || (
                                  shouldShowJobOverdueLabel(job)
                                  && (job.status === 'PendingOwnerApproval' || job.status === 'PendingExternalApproval')
                                )
                              }
                              hideInProgressOverdueSubline={activeJobView === 'overdue' && !isDepartmentOutgoingView}
                              footer={statusDate
                                ? (
                                  <span className={`text-[0.68rem] font-bold ${getCitizenGridStatusDateFooterClass(job.status)}`}>
                                    {formatDateTime(statusDate, locale)}
                                  </span>
                                )
                                : undefined}
                            />
                          </StatusPill>
                          {activeJobView === 'all' && isTerminalJob && jobExtraTimeMarkers}
                        </td>
                      )
                    })()}
                    {!hideJobsDueDateColumn && (
                      <td>
                        <DueDatePill value={job.dueDateUtc} completedAtUtc={job.completedAtUtc} locale={locale} highlightReporter={isReporterJob} />
                        {!isTerminalJob && jobExtraTimeMarkers}
                      </td>
                    )}
                    {(isMyRequestsView || isDepartmentOutgoingView) && activeJobView === 'approved' && <td><DateCell value={job.ownerDecidedAtUtc} locale={locale} /></td>}
                    {(isMyRequestsView || isDepartmentOutgoingView) && activeJobView === 'completed' && (
                      <td>
                        <DateCell value={job.completedAtUtc} locale={locale} tone="success" />
                        {jobExtraTimeMarkers}
                      </td>
                    )}
                    {(isMyRequestsView || isDepartmentOutgoingView) && activeJobView === 'rejected' && (
                      <td>
                        <DateCell value={job.updatedAtUtc ?? null} locale={locale} tone="danger" />
                        {jobExtraTimeMarkers}
                      </td>
                    )}
                    <td className="actions-cell">
                      <div className="request-actions">
                        <Button size="sm" variant="secondary" className="inline-flex items-center gap-1.5" onClick={() => openDetail(job.jobId)}>
                          <FileText className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                          {t('jobs.actions.details')}
                        </Button>
                        {!isMyRequestsView && !isDepartmentOutgoingView && isManagerLike && job.status === 'PendingOwnerApproval' && (
                          <Button size="sm" variant="success" className="inline-flex items-center gap-1.5" onClick={() => void handleApproveOwner(job.jobId)}>
                            <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t('jobs.actions.approveOwner')}
                          </Button>
                        )}
                        {!isMyRequestsView && !isDepartmentOutgoingView && isManagerLike && job.status === 'Active' && (
                          <Button size="sm" variant="destructive" className="inline-flex items-center gap-1.5" onClick={() => handleCancel(job.jobId)}>
                            <XCircle className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t('jobs.actions.cancel')}
                          </Button>
                        )}
                        {/* Birimden Giden → Bekleyen: Yönetici onayı. Onaylanınca hedef birimin havuzuna düşer. */}
                        {isDepartmentOutgoingView && currentDepartmentOutgoingView === 'pending' && isManagerLike && job.status === 'PendingOwnerApproval' && (
                          <Button size="sm" variant="success" className="inline-flex items-center gap-1.5" onClick={() => void handleApproveOwner(job.jobId)}>
                            <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t('jobs.actions.approveOwner', 'Onayla')}
                          </Button>
                        )}
                        {/* Birimden Giden → Bekleyen: İptal butonu */}
                        {isDepartmentOutgoingView && currentDepartmentOutgoingView === 'pending' && (
                          isOutgoingTargetApproved ? (
                            <span
                              title="Talep onaylandığı için iptal edilemez"
                              className="inline-block cursor-not-allowed"
                            >
                              <Button
                                size="sm"
                                variant="destructive"
                                disabled
                                className="inline-flex items-center gap-1.5"
                                style={{ pointerEvents: 'none' }}
                              >
                                <XCircle className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                                {t('jobs.actions.cancel', 'İptal')}
                              </Button>
                            </span>
                          ) : (
                            <Button size="sm" variant="destructive" className="inline-flex items-center gap-1.5" onClick={() => handleCancel(job.jobId)}>
                              <XCircle className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                              {t('jobs.actions.cancel', 'İptal')}
                            </Button>
                          )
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
            className={isMyRequestsView ? 'my-requests-pagination' : undefined}
            totalCount={serverPaged ? (serverTotalCount ?? 0) : columnFilteredJobs.length}
            pageSize={jobsPageSize}
            currentPage={jobsPage}
            onPageSizeChange={setJobsPageSize}
            onPageChange={setJobsPage}
          />
        </section>
      )}

      {detail && createPortal(
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 p-4"
          role="presentation"
        >
          {isMyRequestsView ? (
            <MyRequestDetailModal
              detail={detail}
              title={detailHeaderTitle}
              locale={locale}
              detailLoading={detailLoading}
              citizenSourceMessage={citizenSourceMessage}
              detailStatusClass={detailStatusClass}
              statusContent={myRequestStatusContent}
              statusLabel={myRequestStatusLabel}
              statusNoteContent={myRequestStatusNoteContent}
              canChangeDueDate={canChangeDetailDueDate}
              detailDueDateEdit={detailDueDateEdit}
              onOpenDueDateEdit={openDetailDueDateEdit}
              onCloseDueDateEdit={closeDetailDueDateEdit}
              onDueDateChange={value => setDetailDueDateEdit(current => current ? { ...current, value: clampDueDatePickerValue(value, 2, weekendDueMin), mode: 'confirm' } : current)}
              onDueDateSave={() => void handleDetailDueDateSave()}
              jobExtraTimeReview={jobExtraTimeReview}
              onOpenExtraTimeReview={() => void openJobExtraTimeReview()}
              onExtraTimeDecision={decision => void handleJobExtraTimeDecision(decision)}
              onCancelExtraTimeReview={() => setJobExtraTimeReview(null)}
              onClose={closeDetail}
              onPrint={() => printJobDetail(detail, locale, t, {
                incomingTargetView: isIncomingRequestDetail,
                myRequestView: isMyRequestsView,
                requestLabel: citizenSourceMessage?.category,
                sourceChannel: citizenSourceMessage?.channel,
              })}
              onCancel={isEdevletSourceDetail && (detailContext === 'social' || detailContext === 'returned')
                ? undefined
                : (returnedTargetApproved
                ? undefined
                : (detailContext === 'social'
                  ? (canCancelSocialDetail
                    ? (socialActions?.cancel ?? (() => handleCancel(detail.jobId)))
                    : undefined)
                  : (socialActions?.cancel ?? (canCancelDetail ? () => handleCancel(detail.jobId) : undefined))))}
              onForwardReturned={canForwardReturnedDetail ? openReturnedForwardModal : undefined}
              onEdit={(isEdevletSourceDetail && (detailContext === 'social' || isReturnedRequestDetail)) || hideMyRequestDetailEdit || socialActions?.editDisabledTitle
                ? undefined
                : (socialActions?.edit ?? ((isReturnedRequestDetail ? canEditReturnedDetailJob : canEditMyRequestDetailJob) && !myRequestEditing ? startMyRequestEdit : undefined))}
              onGoToConversation={isEdevletSourceDetail
                ? undefined
                : (socialActions?.goToConversation ?? (isCitizenRequestDetail && canShowCitizenWhatsAppConversation(detail, citizenSourceMessage, user) ? openCitizenConversationModal : undefined))}
              showManagerNoteColumn={showManagerNoteColumn}
              canEditManagerNote={canEditManagerNote}
              canManageCoordination={canManageCoordination}
              hideTaskPlainDescription={isManagerLike}
              managerNoteDraft={managerNoteDraft}
              managerNoteEditing={managerNoteEditing}
              managerNoteSaved={managerNoteSaved}
              managerNoteSaving={managerNoteSaving}
              onManagerNoteDraftChange={value => {
                setManagerNoteDraft(value)
                setManagerNoteSaved(false)
              }}
              onManagerNoteEditStart={() => {
                setManagerNoteDraft(ownManagerNoteText)
                setManagerNoteEditing(true)
                setManagerNoteSaved(false)
              }}
              onManagerNoteEditCancel={() => {
                setManagerNoteDraft(ownManagerNoteText)
                setManagerNoteEditing(false)
              }}
              currentUserId={user?.userId}
              onManagerNoteSave={() => void handleSaveManagerNote()}
              onManagerNoteDeleteConfirm={() => void handleDeleteManagerNote()}
              setConfirmDialog={setConfirmDialog}
              canEditJobAttachments={canEditMyRequestAttachments}
              showAttachmentLockNotice={showMyRequestAttachmentLockNotice}
              attachmentLockText={myRequestAttachmentLockText}
              attachmentUploading={attachmentUploading}
              onAttachmentUpload={async (file, onProgress) => {
                setAttachmentUploading(true)
                try {
                  await api.uploadJobAttachment(detail.jobId, file, onProgress)
                  invalidateJobs(queryClient, detail.jobId)
                  await refreshDetail()
                } finally {
                  setAttachmentUploading(false)
                }
              }}
              onAttachmentDelete={async (id) => {
                await api.deleteAttachment(id)
                invalidateJobs(queryClient, detail.jobId)
                await refreshDetail()
              }}
              onDownloadTaskAttachment={(attachmentId, fileName) => void handleDownloadTaskAttachment(attachmentId, fileName)}
              isEditing={myRequestEditing}
              editDraft={myRequestEditDraft ?? undefined}
              onEditDraftChange={patch => setMyRequestEditDraft(current => current ? { ...current, ...patch } : current)}
              editSaving={myRequestEditSaving}
              onSaveEdit={() => void handleSaveMyRequestEdit()}
              onCancelEdit={cancelMyRequestEdit}
              editError={myRequestEditing ? error : null}
              useMyRequestsFieldLayout
              forceCitizenDetailCards={detailContext === 'social' || detailContext === 'returned'}
              citizenOutboundMessage={detail.citizenOutboundMessage}
              citizenApprovalReleasedNote={detail.citizenApprovalReleasedNote}
              operatorSocialEdit={operatorCitizenListEdit}
              myRequestsEditStyle={isMyRequestsView}
              returnedRequestDetail={isReturnedRequestDetail}
              canEditSocialTitleDescription={canEditSocialTitleDescription}
            />
          ) : (
          <section
            className={`detail-modal-shell${isRequestDetailContext ? ' detail-modal-shell--my-request' : ''} flex max-h-[min(85dvh,52rem)] flex-col overflow-hidden rounded-[var(--radius-2xl)] bg-white shadow-2xl`}
            onClick={e => e.stopPropagation()}
          >
            {/* Fixed header */}
            <div className={`detail-modal-header-layout detail-modal-header-mobile detail-modal-header-mobile--actions-grid shrink-0 ${isRequestDetailContext ? 'my-request-detail-header px-6 py-3' : 'border-b border-slate-100 px-4 py-2'}`}>
              <div className="detail-modal-header-title min-w-0">
                <div className={isRequestDetailContext ? `my-request-detail-header__title${isEdevletDetail || preserveDetailTitleCase ? ' my-request-detail-header__title--preserve-case' : ''}` : 'text-[0.75rem] font-extrabold uppercase tracking-[0.18em] text-slate-600'}>
                  {isRequestDetailContext ? <DetailModalTitle title={detailHeaderTitle} /> : detailHeaderTitle}
                </div>
              </div>
              <DetailModalHeaderBrand
                preferLeftForBusyActions={
                  isIncomingRequestDetail
                  && isCitizenRequestDetail
                  && detail != null
                  && (detail.status === 'PendingOwnerApproval' || detail.status === 'PendingExternalApproval')
                }
              />
              <div className={`detail-modal-header-actions detail-modal-header-actions--mobile-grid flex shrink-0 flex-nowrap items-center gap-2${isIncomingRequestDetail && detail != null && !isOpenPlannedJob({ ...detail, taskCount: detail.tasks?.length ?? 0 }) && (canApproveDetail || canAssignIncomingDetail || canApproveTargetDetail) && !hideIncomingApproveCancelByView ? ' detail-modal-header-actions--compact' : ''}`}>
                {isCitizenRequestDetail && detail.sourceType !== 'EDevlet' && !isEdevletDetail && canShowCitizenWhatsAppConversation(detail, citizenSourceMessage, user) && (
                  <Button
                    type="button"
                    size="lg"
                    className="inline-flex items-center gap-1.5 !bg-sky-400 !text-white hover:!bg-sky-500"
                    onClick={openCitizenConversationModal}
                  >
                    <MessageSquareText className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('social.goToConversation', 'Yazışmaya Git')}
                  </Button>
                )}
                {(canApproveDetail || canAssignIncomingDetail) && !hideIncomingApproveCancelByView && (
                  <Button type="button" size="lg" variant="success" className="inline-flex items-center gap-1.5" onClick={() => void handleApproveOwner(detail.jobId)}>
                    <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('jobs.actions.approveOwner', 'Onayla')}
                  </Button>
                )}
                {canApproveTargetDetail && activeDeptId && !hideIncomingApproveCancelByView && (
                  <Button type="button" size="lg" variant="success" className="inline-flex items-center gap-1.5" onClick={() => handleApproveTarget(detail.jobId, activeDeptId)}>
                    <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('jobs.actions.approveOwner', 'Onayla')}
                  </Button>
                )}
                {isIncomingRequestDetail && detail != null && !isOpenPlannedJob({ ...detail, taskCount: detail.tasks?.length ?? 0 })
                  && (canApproveDetail || canAssignIncomingDetail || canApproveTargetDetail)
                  && !hideIncomingApproveCancelByView && (
                  <Button
                    type="button"
                    size="lg"
                    className="inline-flex items-center gap-1.5 !bg-[#d4a017] !text-white hover:!bg-[#c49612]"
                    onClick={() => openPlanConfirm(detail)}
                  >
                    <ClipboardList className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('jobs.actions.plan', 'Plana Al')}
                  </Button>
                )}
                {canApproveIncomingCloseDetail && incomingPendingCloseTask && !hideIncomingApproveCancelByView && (
                  <Button type="button" size="lg" variant="success" className="inline-flex items-center gap-1.5" onClick={() => handleApproveIncomingCloseDetail(incomingPendingCloseTask.taskId)}>
                    <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('tasks.actions.approveClose', 'Onayla')}
                  </Button>
                )}
                {/* Taleplerim detayında, "Talebi İptal Et"in soluna Düzenle — tüm kullanıcı tiplerinde.
                    Aktif/pasif koşulu ve teal arka plan rengi gridview'daki Düzenle ile birebir aynı
                    (card 648/653/654). */}
                {isMyRequestsView && !hideMyRequestDetailEdit && detail != null && (() => {
                  const canEditDetailJob = canReporterEditMyRequest
                    || canOperatorEditPendingExternalJob(user?.role, { ...detail, taskCount: detail.tasks?.length ?? 0 })
                    || isPreApprovalStatus(detail.status)
                    || (isManagerLike && (
                    (detail.requestType === 'ExternalUnit' && detail.status === 'PendingExternalApproval')
                    || (detail.requestType === 'InternalUnit' && detail.status === 'Active')
                    || (detail.status === 'Active' && (detail.tasks?.length ?? 0) === 0)
                  ))
                  return canEditDetailJob ? (
                    <Button
                      type="button"
                      size="lg"
                      className="inline-flex items-center gap-1.5 bg-teal-700 text-white hover:bg-teal-800"
                      onClick={() => navigate(getRequestEditPath(detail))}
                    >
                      <PenLine className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                      {t('jobs.actions.edit', 'Düzenle')}
                    </Button>
                  ) : null
                })()}
                {canForwardReturnedDetail && (
                  <Button
                    type="button"
                    size="lg"
                    className="inline-flex items-center gap-1.5 !bg-orange-600 !text-white hover:!bg-orange-700"
                    onClick={openReturnedForwardModal}
                  >
                    <Send className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('jobs.actions.forward', 'Talebi Yönlendir')}
                  </Button>
                )}
                {canForwardTargetDetail && (
                  <Button
                    type="button"
                    size="lg"
                    className="inline-flex items-center gap-1.5 bg-teal-700 text-white hover:bg-teal-800"
                    onClick={openForwardModal}
                  >
                    <Send className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('jobs.actions.forward', 'Talebi Yönlendir')}
                  </Button>
                )}
                {canCancelDetail && !hideIncomingApproveCancelByView && (
                  <Button
                    type="button"
                    size="lg"
                    variant="destructive"
                    className="inline-flex items-center gap-1.5"
                    onClick={() => handleCancel(detail.jobId)}
                  >
                    <XCircle className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('jobs.actions.cancel', 'İptal Et')}
                  </Button>
                )}
                {messageApprovalActions ? (
                  <>
                    {messageApprovalActions.onEditNote ? (
                      <Button
                        type="button"
                        size="lg"
                        className="inline-flex items-center gap-1.5 bg-orange-500 text-white hover:bg-orange-600"
                        onClick={messageApprovalActions.onEditNote}
                      >
                        <PenLine className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                        {t('citizenMessageApproval.actions.editNote', 'Notu Düzenle')}
                      </Button>
                    ) : null}
                    {messageApprovalActions.canRelease && messageApprovalActions.onRelease ? (
                      <Button
                        type="button"
                        size="lg"
                        variant="success"
                        className="inline-flex items-center gap-1.5"
                        onClick={messageApprovalActions.onRelease}
                      >
                        <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                        {t('citizenMessageApproval.actions.release', 'Mesajı Onayla')}
                      </Button>
                    ) : null}
                  </>
                ) : null}
                {onChangeStatusToInProgress
                  && detail
                  && (detail.status === 'Completed' || detail.status === 'Cancelled') ? (
                  <Button
                    type="button"
                    size="lg"
                    className="inline-flex items-center gap-1.5 bg-[#007985] text-white shadow-sm hover:bg-[#006570]"
                    onClick={() => onChangeStatusToInProgress(detail.jobId)}
                  >
                    <Route className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('citizenMessageApproval.actions.changeStatus', 'Talep Durumunu Değiştir')}
                  </Button>
                ) : null}
                {!messageApprovalActions && !isEdevletDetail ? (
                  <Button
                    type="button"
                    size="lg"
                    variant="ghost"
                    className="detail-print-action inline-flex items-center gap-1.5 text-slate-700 hover:bg-slate-100"
                    onClick={() => printJobDetail(detail, locale, t, {
                      incomingTargetView: isIncomingRequestDetail,
                      requestLabel: citizenSourceMessage?.category,
                      sourceChannel: citizenSourceMessage?.channel,
                    })}
                    aria-label={t('common.print', 'Yazdır')}
                  >
                    <Printer className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('common.print', 'Yazdır')}
                  </Button>
                ) : null}
                <button
                  type="button"
                  onClick={closeDetail}
                  className="detail-modal-header-close flex size-9 items-center justify-center rounded-full bg-red-500 text-white shadow transition-colors hover:bg-red-600 active:scale-95"
                  aria-label={t('common.close', 'Kapat')}
                >
                  <XIcon className="size-5" />
                </button>
              </div>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* Talep Detayları başlığı, Görev popup'undaki "İlgili Talep Detayları"/"Görev Detayları"
                  kutularıyla aynı kart tasarımı (form-card page-stack) — üstte sadece çizgi yerine tam
                  kenarlıklı kart (card 650/386). */}
              <section className="my-request-detail-main form-card page-stack mb-5">
                <MyRequestSectionHeading icon={ClipboardList} tone="primary" className={canReturnToOperatorDetail ? 'job-detail-card-title--spread' : undefined}>
                  <span className={canReturnToOperatorDetail ? 'my-request-detail-info-heading flex min-w-0 flex-1 items-center justify-between gap-2' : undefined}>
                    <span>{t('jobs.detail.requestInfo', 'Talep Detayları')}</span>
                    {canReturnToOperatorDetail ? (
                      <button
                        type="button"
                        className="ml-auto mr-2 inline-flex shrink-0 items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700 hover:underline"
                        onClick={openReturnToOperatorModal}
                      >
                        <Undo2 className="size-3.5 shrink-0" aria-hidden />
                        {t('jobs.actions.returnToOperator', 'Operatöre İade Et')}
                      </button>
                    ) : null}
                  </span>
                </MyRequestSectionHeading>
                {/* İlk satır Taleplerim gibi yekpare tek dış çerçeve (card #1536); kolon içleri border-r ile ayrılır. */}
                <div className="my-request-detail-main__grid overflow-hidden rounded-xl border border-slate-200 bg-white lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1.15fr)_minmax(0,1fr)]">
                  {/* Kolon 1: başlık + talep no/tip (sağa hizalı, card #1534) + açıklama */}
                  <div className="min-w-0 border-b border-slate-200 p-4 lg:border-b-0 lg:border-r">
                    <MyRequestSectionHeading icon={FileText} className="my-request-title-heading">
                      <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1">
                        <span className="min-w-0 font-semibold text-slate-900">
                          {detail.sourceType === 'EDevlet' ? detail.title : normalizeTitleCaseField(detail.title)}
                        </span>
                        <span className="ml-auto flex max-w-full flex-col items-end justify-center gap-1 text-right">
                          <span className="inline-flex max-w-full items-center justify-end gap-1">
                            {(isIncomingRequestDetail || isEdevletDetail) && isCitizenRequestDetail ? (
                              <span style={{ color: getChannelLabelColor(detail.sourceType === 'EDevlet' ? 'EDevlet' : (citizenSourceMessage?.channel ?? detail.sourceChannel ?? 'WhatsApp')) }}>
                                <ChannelIcon
                                  channel={detail.sourceType === 'EDevlet' ? 'EDevlet' : (citizenSourceMessage?.channel ?? detail.sourceChannel ?? 'WhatsApp')}
                                  className="size-3.5 shrink-0"
                                />
                              </span>
                            ) : null}
                            <span className="max-w-full break-words text-xs font-semibold leading-tight text-slate-500">
                              {isCitizenRequestDetail
                                ? formatCitizenRequestNumber(citizenSourceMessage ?? {
            citizenRequestNumber: detail.citizenRequestNumber,
            citizenRequestNumberYear: detail.citizenRequestNumberYear,
            createdAtUtc: detail.createdAtUtc,
          }, locale)
                                : formatJobDisplayNumberText(detail, locale)}
                            </span>
                          </span>
                          {isCitizenRequestDetail ? (
                            <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-bold leading-tight text-orange-600">
                              {t('jobs.detail.citizenRequest', 'Vatandaş Talebi')}
                            </span>
                          ) : (
                            <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-bold leading-tight text-orange-600">
                              {detail.requestType === 'ExternalUnit'
                                ? t('jobs.requestType.external', 'Birim Dışı')
                                : t('jobs.requestType.internal', 'Birim İçi')}
                            </span>
                          )}
                        </span>
                      </span>
                    </MyRequestSectionHeading>
                    <RichTextContent
                      value={detail.description}
                      emptyText={t('common.none')}
                      className="rich-text-content mt-1.5 text-sm leading-5 text-slate-900"
                    />
                  </div>
                  <div className="min-w-0 border-b border-slate-200 p-4 lg:border-b-0 lg:border-r">
                    <MyRequestSectionHeading icon={Info} className="job-detail-card-title--spread">
                      <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                        <span>{t('jobs.detail.requestInfoFields', 'Talep Bilgileri')}</span>
                        <span className="ml-auto flex shrink-0 items-center gap-3">
                          {/* Birime Gelen (#3489): kanal VT no solunda + Talep Kanalı satırında; diğer yüzeylerde başlıkta (#1532). */}
                          {isCitizenRequestDetail ? (
                            <span
                              className="inline-flex items-center gap-0.5 text-[0.74rem] font-semibold"
                              style={{ color: getChannelLabelColor(detail.sourceType === 'EDevlet' ? 'EDevlet' : (citizenSourceMessage?.channel ?? detail.sourceChannel ?? 'WhatsApp')) }}
                            >
                              <ChannelIcon channel={detail.sourceType === 'EDevlet' ? 'EDevlet' : (citizenSourceMessage?.channel ?? detail.sourceChannel ?? 'WhatsApp')} className="size-3.5 shrink-0" />
                              {getSocialChannelLabel(t, detail.sourceType === 'EDevlet' ? 'EDevlet' : (citizenSourceMessage?.channel ?? detail.sourceChannel ?? 'WhatsApp'))}
                            </span>
                          ) : null}
                          <span className="flex flex-col items-end text-right leading-tight">
                            <span className="text-xs font-bold text-slate-500">{t('jobs.columns.priority', 'Öncelik')}</span>
                            <span className={`text-[11px] font-semibold ${getPriorityColorClass(detail.priority)} ${detail.priority === 'High' || detail.priority === 'VeryHigh' || detail.priority === 'Critical' ? 'font-extrabold' : ''}`}>
                              {getPriorityLabel(t, detail.priority)}
                            </span>
                          </span>
                        </span>
                      </span>
                    </MyRequestSectionHeading>
                    <div className="my-request-detail-fields divide-y divide-slate-100">
                    {(isCitizenRequestDetail ? [
                      {
                        // Vatandaş adı üst, telefon no alt satırda (card #1545).
                        // Mobilde slash yok, etiketler alt alta (#3229).
                        label: (
                          <>
                            <span className="hidden md:inline">{t('jobs.detail.citizenNamePhone', 'Vatandaş Adı / Telefon No')}</span>
                            <StackedFieldLabel
                              className="md:hidden"
                              top={t('social.citizenName', 'Vatandaş Adı')}
                              bottom={t('jobs.detail.citizenPhone', 'Telefon No')}
                            />
                          </>
                        ),
                        value: (
                          <StackedFieldValue
                            top={detail.citizenName}
                            bottom={formatCitizenPhoneDisplay(detail.citizenPhone)}
                            secondaryClassName="citizen-contact-phone-value"
                          />
                        ),
                        rowClass: 'job-detail-field-row--citizen-contact',
                      },
                      ...edevletExtraPhoneFields(detail, t),
                      ...(isEdevletDetail && detail.citizenEmail?.trim() ? [{
                        label: t('jobs.detail.citizenEmail', 'Vatandaş / e-Posta'),
                        value: detail.citizenEmail.trim(),
                        rowClass: 'job-detail-field-row--citizen-contact',
                      }] : []),
                      ...(isEdevletDetail && detail.title.toLocaleLowerCase('tr').includes('bilgilendirilme') && !detail.title.toLocaleLowerCase('tr').includes('iptal') ? [{
                        label: t('edevletBasvurular.requestedNeighborhoods', 'Bilgi İstenen Mahalleler'),
                        value: (
                          <span className="block max-h-[10lh] overflow-y-auto font-semibold text-orange-600">
                            {toTitleCaseTr(formatInformationNeighborhoods(detail.neighborhood) ?? '') || t('common.none', '—')}
                          </span>
                        ),
                      }] : []),
                      ...(isEdevletDetail && detail.title.toLocaleLowerCase('tr').includes('bilgilendirilme') ? [{
                        label: t('edevletBasvurular.actionToTake', 'Alınacak Aksiyon'),
                        value: (
                          <span className={`font-semibold ${detail.title.toLocaleLowerCase('tr').includes('iptal') ? 'text-red-600' : 'text-emerald-600'}`}>
                            {detail.title.toLocaleLowerCase('tr').includes('iptal')
                              ? t('edevletBasvurular.removePhoneFromSms', 'SMS sisteminden vatandaşımızın telefon numarası çıkarılmalıdır.')
                              : t('edevletBasvurular.addPhoneToSms', 'SMS sistemine vatandaşımızın telefon numarası eklenmelidir.')}
                          </span>
                        ),
                      }] : isEdevletTalepOneri(detail) ? [{
                        label: t('jobs.detail.citizenAddressInfo', 'Vatandaş Adres Bilgisi'),
                        value: (
                          <CitizenAddressPeekButton
                            plainText={toTitleCaseTr(detail.citizenContactAddress?.trim() ?? '') || '—'}
                          />
                        ),
                      }] : hasCitizenAddress(detail) ? [{
                        label: t('jobs.detail.citizenAddressInfo', 'Vatandaş Adres Bilgisi'),
                        value: (
                          <CitizenAddressPeekButton
                            neighborhood={detail.neighborhood}
                            street={detail.street}
                            streetNo={detail.streetNo}
                            openAddress={detail.openAddress}
                            coordinates={displayMapsLink(detail.locationMapsUrl, detail.latitude, detail.longitude)}
                          />
                        ),
                      }] : []),
                      {
                        // Talep yeri (birim) üst, oluşturan personel alt satırda (cards #1295/#1544/#1545).
                        // Dış birim yeşil çerçeve kaldırıldı — eski düz görünüm (card #r455).
                        label: requestLocationFieldLabel(detail, t),
                        value: <StackedFieldValue top={detail.ownerDepartmentName} bottom={detail.createdByDisplayName} />,
                        rowClass: 'job-detail-field-row--location-creator',
                      },
                      ...(isReturnedRequestDetail
                        ? [
                            {
                              label: t('social.label', 'Talep Etiketi'),
                              value: citizenSourceMessage?.category?.trim() || '—',
                            },
                            ...(returnedTargetDepartment
                              ? [{
                                  label: t('jobs.detail.targetDepartment', 'Talep Yapılan Birim'),
                                  value: <ExternalDestinationValue detail={detail} framed={false} />,
                                }]
                              : [
                                  {
                                    label: t('jobs.detail.targetDepartment', 'Talep Yapılan Birim'),
                                    value: detail.returnedFromDepartmentName?.trim() || '—',
                                  },
                                  {
                                    label: t('jobs.detail.returnedReason', 'Talep İade Sebebi'),
                                    value: detail.returnedToOperatorReason?.trim() || '—',
                                  },
                                ]),
                          ]
                        : [{
                            // Vatandaş talebinde de standart taleplerle tutarlı kalır — personel bilgisi
                            // gösterilmez (codex review, cards #1544/#1546).
                            label: jobDestinationFieldLabel(detail, t, { includeAssignee: false }),
                            value: <ExternalDestinationValue detail={detail} framed={false} />,
                          }]),
                      ...buildInterDepartmentForwardFields(detail, t, locale),
                      ...(detail.plannedByDisplayName?.trim() ? [{
                        label: t('jobs.detail.plannedBy', 'Plana Alan'),
                        value: detail.plannedByDisplayName.trim(),
                      }] : []),
                      ...(shouldShowRequestApproverField(detail) ? [{
                        label: t('jobs.detail.requestApprover', 'Talebi Onaylayan'),
                        value: getRequestApproverDisplayName(detail) ?? '—',
                      }] : []),
                      ...buildCancelledWithoutTaskInfoRows(detail, t, user, showCancelledCitizenOutboundInRequestInfo),
                    ] : [
                      {
                        // Talep yeri (birim) üst, oluşturan personel alt satırda (cards #1295/#1544/#1545).
                        label: requestLocationFieldLabel(detail, t),
                        value: <StackedFieldValue top={detail.ownerDepartmentName} bottom={detail.createdByDisplayName} />,
                        rowClass: 'job-detail-field-row--location-creator',
                      },
                      {
                        // Birime Gelen/Birimden Giden'de personel bilgisi bu satırdan kaldırılır
                        // (cards #1544/#1546). Dış birim yeşil çerçeve yok (#r455).
                        label: jobDestinationFieldLabel(detail, t, { includeAssignee: false }),
                        value: <ExternalDestinationValue detail={detail} framed={false} />,
                      },
                      ...(detail.plannedByDisplayName?.trim() ? [{
                        label: t('jobs.detail.plannedBy', 'Plana Alan'),
                        value: detail.plannedByDisplayName.trim(),
                      }] : []),
                      ...(shouldShowRequestApproverField(detail) ? [{
                        label: hasOwnerUnitManagerApproval(detail)
                          ? (
                            <StackedFieldLabel
                              top={t('jobs.detail.requestingUnitApprovalTop', 'Talep Eden Birim')}
                              bottom={t('jobs.detail.unitManagerApprovalBottom', 'Yönetici Onayı')}
                            />
                          )
                          : t('jobs.detail.requestApprover', 'Talebi Onaylayan'),
                        value: getRequestApproverDisplayName(detail) ?? '—',
                      }] : []),
                      ...(hasRealTargetDecision(detail) ? [{
                        label: (
                          <StackedFieldLabel
                            top={t('jobs.detail.targetUnitApprovalTop', 'Hedef Birim')}
                            bottom={t('jobs.detail.unitManagerApprovalBottom', 'Yönetici Onayı')}
                          />
                        ),
                        value: getJobTargetApproverDisplayName(detail) ?? '—',
                      }] : []),
                      ...(shouldShowJobProjectField(detail) ? [{ label: 'Proje mi', value: <JobProjectValue job={detail} t={t} /> }] : []),
                      ...(forwardReasonDisplay ? [{ label: t('jobs.forward.reasonLabel', 'Talep Yönlenme Sebebi'), value: forwardReasonDisplay }] : []),
                      ...buildCancelledWithoutTaskInfoRows(detail, t, user, showCancelledCitizenOutboundInRequestInfo),
                    ]).map((field, fieldIndex) => (
                      <div key={fieldIndex} className={`job-detail-field-row job-detail-field-row--request-info${'rowClass' in field && field.rowClass ? ` ${field.rowClass}` : ''}`}>
                        <div className={`job-detail-field-row__label${'labelClass' in field && field.labelClass ? ` ${field.labelClass}` : ''}`}>{field.label}</div>
                        <div className={`job-detail-field-row__value ${'valueClass' in field && field.valueClass ? field.valueClass : typeof field.value === 'string' ? 'text-slate-900' : ''}`}>{field.value}</div>
                      </div>
                    ))}
                    {isCitizenRequestDetail
                      && (detail.status === 'Cancelled' || detail.status === 'Rejected')
                      && !isCancelledCitizenRequestWithoutTasks(detail)
                      && detail.cancelReason?.trim()
                      ? (() => {
                      const cancelledNote = detail.cancelReason?.trim() || '—'
                      const outboundDisplay = resolveCitizenCancelOutboundDisplay(detail, cancelledNote)
                      const outboundDiffers = Boolean(
                        outboundDisplay
                        && cancelledNote !== '—'
                        && outboundDisplay.localeCompare(cancelledNote, 'tr', { sensitivity: 'accent' }) !== 0,
                      )
                      const rows: { label: string; value: React.ReactNode; labelClass?: string; valueClass?: string }[] = []
                      rows.push({
                        label: t('tasks.detail.cancelNote', 'İptal Notu'),
                        value: cancelledNote,
                        valueClass: 'citizen-terminal-note-value citizen-terminal-note-value--end text-slate-900',
                      })
                      if (showCancelledCitizenOutboundInRequestInfo) {
                        const outboundField = citizenOutboundOrPending(
                          outboundDisplay,
                          t('jobs.statusLabel.pendingApproval', 'Onay Bekleyen'),
                        )
                        rows.push({
                          label: t('citizenDirectory.citizenOutboundMessage', 'Vatandaşa Giden Mesaj'),
                          labelClass: outboundField.pending ? undefined : 'text-red-600',
                          value: outboundField.value,
                          valueClass: outboundField.pending
                            ? `${CITIZEN_OUTBOUND_PENDING_VALUE_CLASS} citizen-terminal-note-value--end`
                            : outboundDiffers
                              ? 'citizen-terminal-note-value citizen-terminal-note-value--end text-red-600'
                              : 'citizen-terminal-note-value citizen-terminal-note-value--end text-slate-900',
                        })
                        const editorField = buildCitizenOutboundEditorField(
                          detail.citizenOutboundEditorDisplayName,
                          t,
                          true,
                          outboundField.pending,
                          detail.citizenOutboundRelayerDisplayName,
                        )
                        if (editorField) {
                          rows.push({
                            label: editorField.label,
                            value: editorField.value,
                            valueClass: 'text-slate-900',
                          })
                        }
                      }
                      return rows.map(row => (
                        <div key={row.label} className="job-detail-field-row job-detail-field-row--request-info">
                          <div className={`job-detail-field-row__label${row.labelClass ? ` ${row.labelClass}` : ''}`}>{row.label}</div>
                          <div className={`job-detail-field-row__value ${row.valueClass ?? 'text-slate-900'}`}>{row.value}</div>
                        </div>
                      ))
                    })() : null}
                    </div>
                  </div>
                  <div className="min-w-0 p-4">
                    {(() => {
                      // Birime Gelen / Birimden Giden Süreç kolonu Taleplerim timeline tasarımını kullanır (card #1527).
                      const processSteps = buildJobProcessSteps(t, detail, locale, {
                        hideOwnerApproval: false,
                        ownerApprovalBeforeStatus: true,
                        // Gelen ve Giden birim dışı: hedef onayı beklerken tek sentetik adım (cards #1641/#1642).
                        showPendingTargetApprovalAfterStatus: true,
                        // Birime Gelen: Active + görev yok da UI'da Onay Bekleyen (card #1535).
                        unassignedActiveAsPending: isIncomingRequestDetail,
                      })
                      const detailOverdue = shouldShowJobOverdueLabel(detail)
                      const activeStatusLabel = detailOverdue
                        ? formatOverdueInProgressStatus(t)
                        : t('jobs.statusLabel.inProgress', 'Yapılmakta')
                      const openPlannedStatusLabel = formatOpenPlannedStatusLabel(
                        t,
                        { ...detail, taskCount: detail.tasks?.length ?? 0 },
                        detailOverdue,
                      )
                      const incomingOutgoingStatusLabelRaw = openPlannedStatusLabel
                        ?? (isCitizenRequestDetail
                        ? getCitizenRequestDetailStatusLabel(t, detail)
                        : isIncomingRequestDetail
                          ? (
                            getExternalUnitTargetDisplayStatus(t, detail)
                            ?? (detail.status === 'Active' && countOpenWorkTasks(detail) === 0
                              ? t('jobs.statusLabel.pendingApproval', 'Onay Bekleyen')
                              : detail.status === 'Active'
                                ? activeStatusLabel
                                : detail.status === 'Completed'
                                  ? t('jobs.statusLabel.completed', 'Tamamlanan')
                                  : getJobStatusLabel(t, detail.status))
                          )
                          : getExternalUnitOwnerDisplayStatus(t, detail)
                            ?? (detail.status === 'Active'
                              ? activeStatusLabel
                              : detail.status === 'Completed'
                                ? t('jobs.statusLabel.completed', 'Tamamlanan')
                                : getJobStatusLabel(t, detail.status)))
                      const incomingOutgoingStatusLabel = detailOverdue
                        && typeof incomingOutgoingStatusLabelRaw === 'string'
                        && isPendingApprovalText(incomingOutgoingStatusLabelRaw)
                        ? `${incomingOutgoingStatusLabelRaw} ${t('jobs.statusLabel.overdue', 'Geciken')}`
                        : incomingOutgoingStatusLabelRaw
                      const dueDateContent = detailDueDateEdit?.jobId === detail.jobId ? (
                        <div className="mt-1 flex flex-col gap-1.5">
                          <DateTimePicker
                            value={detailDueDateEdit.value}
                            onChange={dateValue => setDetailDueDateEdit(current => current ? { ...current, value: clampDueDatePickerValue(dateValue, 2, weekendDueMin), mode: 'confirm' } : current)}
                            placeholder={t('jobs.form.dueDate', 'Bitiş Tarihi')}
                            className={detailDueDateEdit.mode === 'picking' ? 'h-0 overflow-visible [&>button:first-of-type]:sr-only [&>button:nth-of-type(2)]:hidden' : 'hidden'}
                            forceUp
                            autoOpen
                            minDateTime={earliestDueDatePickerValue(2, undefined, weekendDueMin)}
                            onClose={detailDueDateEdit.mode === 'picking' ? closeDetailDueDateEdit : undefined}
                          />
                          {detailDueDateEdit.mode === 'confirm' && (
                            <div className="flex max-w-[18rem] flex-col gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2">
                              <span className="text-xs font-semibold text-slate-900">
                                {detailDueDateEdit.value
                                  ? formatDateTime(new Date(detailDueDateEdit.value).toISOString(), locale)
                                  : t('common.none')}
                              </span>
                              <div className="inline-actions justify-start gap-1.5">
                                <Button type="button" size="sm" variant="success" disabled={detailDueDateEdit.saving} onClick={() => void handleDetailDueDateSave()}>
                                  {detailDueDateEdit.saving ? t('common.loading') : t('common.save', 'Kaydet')}
                                </Button>
                                <Button type="button" size="sm" variant="secondary" disabled={detailDueDateEdit.saving} onClick={closeDetailDueDateEdit}>
                                  {t('common.cancel', 'Vazgeç')}
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : jobExtraTimeReview?.jobId === detail.jobId ? (
                        <div className="mt-1 flex max-w-[20rem] flex-col gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2">
                          <span className="text-xs font-semibold text-slate-900">
                            {jobExtraTimeReview.loading
                              ? t('common.loading')
                              : jobExtraTimeReview.proposedDueDateUtc
                                ? `${t('tasks.actions.extraTimeRequest', 'Ek süre iste')}: ${formatDateTime(jobExtraTimeReview.proposedDueDateUtc, locale)}`
                                : t('tasks.actions.extraTimePendingMarker', '(Ek süre talebi)')}
                          </span>
                          <div className="inline-actions justify-start gap-1.5">
                            <Button type="button" size="sm" variant="success" disabled={jobExtraTimeReview.saving || jobExtraTimeReview.loading} onClick={() => void handleJobExtraTimeDecision('approve')}>
                              {jobExtraTimeReview.saving ? t('common.loading') : t('common.approve', 'Onayla')}
                            </Button>
                            <Button type="button" size="sm" variant="destructive" disabled={jobExtraTimeReview.saving || jobExtraTimeReview.loading} onClick={() => void handleJobExtraTimeDecision('reject')}>
                              {t('common.reject', 'Reddet')}
                            </Button>
                            <Button type="button" size="sm" variant="secondary" disabled={jobExtraTimeReview.saving} onClick={() => setJobExtraTimeReview(null)}>
                              {t('common.cancel', 'Vazgeç')}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <TimelineDateTimeValue utc={detail.dueDateUtc} locale={locale} />
                          {canChangeDetailDueDate && (
                            <button
                              type="button"
                              className="text-xs font-bold text-emerald-600 underline underline-offset-2 hover:text-emerald-700"
                              onClick={openDetailDueDateEdit}
                            >
                              {t('common.change', 'Değiştir')}
                            </button>
                          )}
                          {isManagerLike && detail.tasks.some(task => task.hasPendingExtraTimeRequest) && (
                            <button
                              type="button"
                              className="text-xs font-bold text-amber-600 underline underline-offset-2 hover:text-amber-700"
                              onClick={() => void openJobExtraTimeReview()}
                            >
                              {t('tasks.actions.viewExtraTimeRequest', 'Ek süre talebini gör')}
                            </button>
                          )}
                        </div>
                      )
                      return (
                        <JobProcessTimeline
                          steps={processSteps}
                          locale={locale}
                          recoveredFromCancellation={isJobRecoveredFromCancellation(detail)}
                          statusContent={(
                            <span className={`inline ${detailStatusClass}`}>
                              {incomingOutgoingStatusLabel}
                            </span>
                          )}
                          statusActorName={
                            shouldShowJobStatusActorName(detail)
                            || (isCancelledCitizenRequestWithoutTasks(detail) && detail.statusActorDisplayName?.trim())
                              ? detail.statusActorDisplayName
                              : null
                          }
                          inProgressAssigneeName={formatJobAssigneeNames(detail)}
                          dueDateContent={dueDateContent}
                          showOverdueYesNo
                          overdueDueDateUtc={detail.dueDateUtc}
                          overdueJobStatus={detail.status}
                          overdueCompletedAtUtc={detail.completedAtUtc}
                          overdueUpdatedAtUtc={detail.updatedAtUtc}
                          dueDateLabelExtra={
                            <DueDateEditorsHint
                              changes={detail.dueDateChanges ?? []}
                              locale={locale}
                            />
                          }
                        />
                      )
                    })()}
                  </div>
                </div>
                {isRequestDetailContext && canManageCoordination && (!(detail.sourceType === 'EDevlet' && detail.title.toLocaleLowerCase('tr').includes('bilgilendirilme')) || showManagerNoteColumn) && (
                  <div className={`my-request-detail-bottom mt-4 grid gap-4 ${isIncomingRequestDetail ? 'my-request-detail-bottom--incoming ' : ''}${detail.sourceType === 'EDevlet' && detail.title.toLocaleLowerCase('tr').includes('bilgilendirilme') ? '' : showManagerNoteColumn ? 'lg:grid-cols-3 my-request-detail-bottom--three-cards' : 'lg:grid-cols-2 my-request-detail-bottom--attachments-only'}`}>
                    {/* Adres Bilgileri — talep oluştururken girilen opsiyonel adres alanları (card 442).
                        Section header Taleplerim detay ile aynı ikon + tipografi (MyRequestSectionHeading). */}
                    {detail.sourceType === 'EDevlet' && detail.title.toLocaleLowerCase('tr').includes('bilgilendirilme') ? null : <div className="my-request-detail-card rounded-xl border border-slate-200 bg-white p-4">
                      <MyRequestSectionHeading icon={MapPin}>
                        {t('address.detailSectionTitle', 'Adres Bilgileri')}
                      </MyRequestSectionHeading>
                      {renderJobAddressInfo(detail)}
                    </div>}
                    {/* 3. sütun: Yönetici Notu — aktif gelen/giden talepte yönetici tarafından düzenlenebilir. */}
                    {showManagerNoteColumn && (
                      <div className="my-request-detail-card rounded-xl border border-slate-200 bg-white p-4">
                        <MyRequestSectionHeading icon={NotebookPen}>
                          {t('jobs.managerNote.title', 'Yönetici Notu')}
                        </MyRequestSectionHeading>
                        <ManagerNotesSection
                          notes={detail.managerNotes}
                          legacyText={detail.managerNote}
                          currentUserId={user?.userId}
                          canEdit={canEditManagerNote}
                          draft={managerNoteDraft}
                          editing={managerNoteEditing}
                          saved={managerNoteSaved}
                          saving={managerNoteSaving}
                          onDraftChange={value => {
                            setManagerNoteDraft(value)
                            setManagerNoteSaved(false)
                          }}
                          onEditStart={() => {
                            setManagerNoteDraft(ownManagerNoteText)
                            setManagerNoteEditing(true)
                            setManagerNoteSaved(false)
                          }}
                          onEditCancel={() => {
                            setManagerNoteDraft(ownManagerNoteText)
                            setManagerNoteEditing(false)
                          }}
                          onSave={() => void handleSaveManagerNote()}
                          onDeleteConfirm={() => void handleDeleteManagerNote()}
                          setConfirmDialog={setConfirmDialog}
                        />
                      </div>
                    )}
                    {/* 4. sütun: Ekler / Fotoğraflar — yalnızca Birimden Giden Onay Bekleyen/Taleplerim
                        (onay öncesi) talepte düzenlenebilir; onaylanmış/birime gelen talepte salt-okunur (card 537/540). */}
                    {(() => {
                      // Başkanlık seviyesi üst düzey yönetici (Reporter + Başkanlık birimi): Taleplerim →
                      // Bekleyen/Yapılmakta Olan/Son Tarihi Geçmiş detayında, talep onaylanmış/aktif olsa da
                      // Ek/Fotoğraf ekleyebilir; kilit uyarısı yerine "Dosya ekle" gösterilir (card 646).
                      const canPresidencyEditAttachments = isPresidencyReporter && isMyRequestsView
                        && (currentMyRequestsView === 'pending' || currentMyRequestsView === 'in-progress' || currentMyRequestsView === 'overdue')
                      const canEditJobAttachments = (isPreApprovalStatus(detail.status) && isMyRequestsView)
                        || canPresidencyEditAttachments
                      // Birimden Giden detayda ek yükleme yok — boş metin + salt okunur (card #1689).
                      // Birime gelen (incoming) talepte kilit uyarısı yalnızca talep gerçekten kapandığında
                      // gösterilir; onay bekleyen/aktif incoming talepte "Talep onaylandığı için..." yer almasın (card 632).
                      const isTerminalRequestStatus = detail.status === 'Completed' || detail.status === 'Cancelled' || detail.status === 'Rejected'
                      const showAttachmentLockNotice = !canEditJobAttachments && !isDepartmentOutgoingView
                        && (isRequestDetailContext ? isTerminalRequestStatus : !isPreApprovalStatus(detail.status))
                      if (detail.sourceType === 'EDevlet' && detail.title.toLocaleLowerCase('tr').includes('bilgilendirilme')) return null
                      return (
                        <div className="my-request-detail-card my-request-detail-card--attachments rounded-xl border border-slate-200 bg-white p-4">
                          <MyRequestSectionHeading icon={Paperclip}>
                            {t('attachments.requestSectionTitle', 'Talep Ekleri')}
                          </MyRequestSectionHeading>
                          <AttachmentSection
                            ownerKind="job"
                            attachments={detail.attachments ?? []}
                            readOnly={!canEditJobAttachments}
                            displayMode="rich-list"
                            emptyText={t('attachments.requestEmpty', 'Talep için ek bulunmamaktadır.')}
                            onUpload={canEditJobAttachments ? async (file, onProgress) => {
                              setAttachmentUploading(true)
                              try {
                                await api.uploadJobAttachment(detail.jobId, file, onProgress)
                                invalidateJobs(queryClient, detail.jobId)
                                await refreshDetail()
                              } finally {
                                setAttachmentUploading(false)
                              }
                            } : undefined}
                            onDelete={canEditJobAttachments ? async (id) => {
                              await api.deleteAttachment(id)
                              invalidateJobs(queryClient, detail.jobId)
                              await refreshDetail()
                            } : undefined}
                            disabled={attachmentUploading}
                          />
                          {showAttachmentLockNotice && (
                            <p className="mt-2 text-xs font-medium text-amber-600">
                              {detail.status === 'Completed'
                                ? t('attachments.lockedCompletedRequest', 'Talep tamamlandığı için sonradan Ek/Fotoğraf eklenemez.')
                                : (detail.status === 'Cancelled' || detail.status === 'Rejected')
                                  ? t('attachments.lockedCancelled', 'Talep iptal edildiği için sonradan Ek/Fotoğraf eklenemez.')
                                  : t('attachments.lockedApproved', 'Talep onaylandığı için sonradan Ek/Fotoğraf eklenemez.')}
                            </p>
                          )}
                        </div>
                      )
                    })()}
                  </div>
                )}
                {!isRequestDetailContext && (isManagerLike || canMutatePreApprovalJob(detail)) && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {canMutatePreApprovalJob(detail) && (
                      <Button type="button" variant="secondary" className="inline-flex items-center gap-1.5" onClick={() => void openEditModal(detail)}>
                        <PenLine className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                        {t('jobs.actions.edit', 'Düzenle')}
                      </Button>
                    )}
                    {canMutatePreApprovalJob(detail) && (
                      <Button type="button" variant="destructive" onClick={() => handleDelete(detail.jobId)}>{t('jobs.actions.delete')}</Button>
                    )}
                  </div>
                )}
              </section>
               
              {detailLoading && <div className="loading">{t('common.loading')}</div>}

            {showWorkflowSections && <section className="mb-5">
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-700">{t('jobs.detail.departments')}</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t('departments.name', 'Müdürlük')}</th>
                    <th>{t('jobs.detail.role')}</th>
                    <th>{t('jobs.detail.approvalStatus', 'Onay Durumu')}</th>
                    <th>{isDepartmentOutgoingView ? t('jobs.detail.approvalDateOutgoing', 'Talep Sahibi Birim Onay Tarihi') : t('jobs.detail.ownerApprovalDate', 'Talebi Yapan Birim Onay Tarihi')}</th>
                    <th>{isDepartmentOutgoingView ? t('jobs.detail.approverOutgoing', 'Talep Sahibi Birim Onaycısı') : t('jobs.detail.ownerApprover', 'Talebi Yapan Birim Onaycısı')}</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.departments.map(d => (
                    <tr key={d.jobDepartmentId}>
                      <td><EmptyCell value={d.departmentName} /></td>
                      <td>{t(`jobs.roles.${d.role}`, d.role)}</td>
                      <td>{t(`jobs.approvalStatuses.${d.approvalStatus}`, d.approvalStatus)}</td>
                      <td>{formatDateTime(d.decidedAtUtc, locale)}</td>
                      <td><EmptyCell value={d.approvedByDisplayName} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>

            </section>}

            {showWorkflowSections && <section className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">{t('jobs.detail.tasks')}</h3>
              </div>
              {detail.tasks.length === 0 ? (
                <div className="empty-state">{t('jobs.detail.noTasks')}</div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t('tasks.columns.title', 'Başlık')}</th>
                      <th>{t('tasks.columns.assignedTo', 'Atanan')}</th>
                      <th>{t('tasks.columns.owner', 'Sahip')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.tasks.map(tk => (
                      <tr key={tk.taskId}>
                        <td><TruncatedText text={tk.title} className="cell-title" /></td>
                        <td><EmptyCell value={tk.assignedUserDisplayName ?? tk.assignedDepartmentName} /></td>
                        <td><EmptyCell value={tk.ownerDisplayName} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>}

            {/* Yöneticisi/koordinasyon yetkisi olmayan kullanıcılar için ikinci satır standart iki kolon tasarımı. */}
            {isRequestDetailContext && !canManageCoordination && !(detail.sourceType === 'EDevlet' && detail.title.toLocaleLowerCase('tr').includes('bilgilendirilme')) && (() => {
              // Incoming talepte kilit uyarısı yalnızca talep kapandığında gösterilir (card 632).
              const showAttachmentLockNotice = detail.status === 'Completed' || detail.status === 'Cancelled' || detail.status === 'Rejected'
              const requestAttachmentLockText = detail.status === 'Completed'
                ? t('attachments.lockedCompletedRequest', 'Talep tamamlandığı için sonradan Ek/Fotoğraf eklenemez.')
                : (detail.status === 'Cancelled' || detail.status === 'Rejected')
                  ? t('attachments.lockedCancelled', 'Talep iptal edildiği için sonradan Ek/Fotoğraf eklenemez.')
                  : t('attachments.lockedApproved', 'Talep onaylandığı için sonradan Ek/Fotoğraf eklenemez.')
              return (
                <div className={`my-request-detail-bottom mb-5 grid gap-4 ${isIncomingRequestDetail ? 'my-request-detail-bottom--incoming ' : ''}${showManagerNoteColumn ? 'lg:grid-cols-3 my-request-detail-bottom--three-cards' : 'lg:grid-cols-2 my-request-detail-bottom--attachments-only'}`}>
                  <section className="my-request-detail-card rounded-xl border border-slate-200 bg-white p-4">
                    <MyRequestSectionHeading icon={MapPin}>
                      {t('address.detailSectionTitle', 'Adres Bilgileri')}
                    </MyRequestSectionHeading>
                    {renderJobAddressInfo(detail)}
                  </section>
                  {showManagerNoteColumn ? (
                  <section className="my-request-detail-card rounded-xl border border-slate-200 bg-white p-4">
                    <MyRequestSectionHeading icon={NotebookPen}>
                      {t('jobs.managerNote.title', 'Yönetici Notu')}
                    </MyRequestSectionHeading>
                    <ManagerNotesReadOnly notes={detail.managerNotes} legacyText={detail.managerNote} />
                  </section>
                  ) : null}
                  <section className="my-request-detail-card my-request-detail-card--attachments rounded-xl border border-slate-200 bg-white p-4">
                    <MyRequestSectionHeading icon={Paperclip}>
                      {t('attachments.requestSectionTitle', 'Talep Ekleri')}
                    </MyRequestSectionHeading>
                    <AttachmentSection
                      ownerKind="job"
                      attachments={detail.attachments ?? []}
                      readOnly
                      displayMode="rich-list"
                      emptyText={t('attachments.requestEmpty', 'Talep için ek bulunmamaktadır.')}
                    />
                    {showAttachmentLockNotice && (
                      <p className="mt-2 text-xs font-medium text-amber-600">
                        {requestAttachmentLockText}
                      </p>
                    )}
                  </section>
                </div>
              )
            })()}

            {!isRequestDetailContext && (() => {
              const readOnlyRequestAttachments = isRequestDetailContext
              const requestAttachmentLockText = detail.status === 'Completed'
                ? t('attachments.lockedCompletedRequest', 'Talep tamamlandığı için sonradan Ek/Fotoğraf eklenemez.')
                : (detail.status === 'Cancelled' || detail.status === 'Rejected')
                  ? t('attachments.lockedCancelled', 'Talep iptal edildiği için sonradan Ek/Fotoğraf eklenemez.')
                  : t('attachments.lockedApproved', 'Talep onaylandığı için sonradan Ek/Fotoğraf eklenemez.')
              return (
                <section className="mb-5">
                  <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-700">
                    {t('attachments.requestSectionTitle', 'Talep Ekleri')}
                  </h3>
                  <AttachmentSection
                    ownerKind="job"
                    attachments={detail.attachments ?? []}
                    readOnly={readOnlyRequestAttachments}
                    displayMode="rich-list"
                    emptyText={readOnlyRequestAttachments ? t('attachments.requestEmpty', 'Talep için ek bulunmamaktadır.') : undefined}
                    onUpload={!readOnlyRequestAttachments ? async (file, onProgress) => {
                      setAttachmentUploading(true)
                      try {
                        await api.uploadJobAttachment(detail.jobId, file, onProgress)
                        invalidateJobs(queryClient, detail.jobId)
                        await refreshDetail()
                      } finally {
                        setAttachmentUploading(false)
                      }
                    } : undefined}
                    onDelete={!readOnlyRequestAttachments ? async (id) => {
                      await api.deleteAttachment(id)
                      invalidateJobs(queryClient, detail.jobId)
                      await refreshDetail()
                    } : undefined}
                    disabled={attachmentUploading}
                  />
                  {readOnlyRequestAttachments && (
                    <p className="mt-2 text-xs font-medium text-amber-600">
                      {requestAttachmentLockText}
                    </p>
                  )}
                </section>
              )
            })()}

            {showWorkflowSections && <section className="mb-5">
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-700">
                {t('auditLog.title', 'Denetim İzi')}
              </h3>
              {auditLogQuery.isLoading ? (
                <div className="loading">{t('common.loading')}</div>
              ) : !auditLogQuery.data || auditLogQuery.data.length === 0 ? (
                <div className="empty-state">{t('auditLog.empty', 'Henüz denetim kaydı bulunmuyor')}</div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t('auditLog.columns.date', 'Tarih')}</th>
                      <th>{t('auditLog.columns.action', 'İşlem')}</th>
                      <th>{t('auditLog.columns.actor', 'Kullanıcı')}</th>
                      <th>{t('auditLog.columns.notes', 'Notlar')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogQuery.data.map(entry => (
                      <tr key={entry.auditLogId}>
                        <td className="text-xs text-slate-500">{new Date(entry.eventTimeUtc).toLocaleString(locale)}</td>
                        <td className="font-semibold">{getAuditActionLabel(t, entry.action)}</td>
                        <td>{entry.actorDisplayName}</td>
                        <td className="text-xs text-slate-500">{entry.notes ? (formatAuditNotes(t, entry.notes) || '—') : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>}

            {/* Görev Detayları — Taleplerim ile aynı ikonlu boxed-kart bileşeni, kod tekrarı yerine
                doğrudan paylaşılan bileşen kullanılıyor (card #1524, ikinci reopen). */}
            {isRequestDetailContext && (
              <MyRequestTaskDetailsSection
                detail={detail}
                locale={locale}
                onDownloadTaskAttachment={(attachmentId, fileName) => void handleDownloadTaskAttachment(attachmentId, fileName)}
                hidePlainDescription={isIncomingRequestDetail || isEdevletDetail || (isDepartmentOutgoingView && activeJobView === 'completed')}
                citizenOutboundMessage={detail.citizenOutboundMessage}
                citizenApprovalReleasedNote={detail.citizenApprovalReleasedNote}
                citizenMessageApproverDisplayName={detail.citizenMessageApproverDisplayName}
                hideMessageApprovalPendingFields={hideMessageApprovalPendingFields}
                hideTaskAttachments={hideTaskAttachments}
                canEditUnapprovedTaskAttachments={Boolean(messageApprovalActions?.onEditNote)}
                taskAttachmentEditorDisplayName={detail.citizenTaskAttachmentEditorDisplayName}
                onUploadTaskAttachment={async (taskId, file) => {
                  await api.uploadTaskAttachment(taskId, file)
                  invalidateJobs(queryClient, detail.jobId)
                  invalidateTasks(queryClient, undefined, detail.jobId)
                  await refreshDetail()
                }}
                onDeleteTaskAttachment={async attachmentId => {
                  await api.deleteAttachment(attachmentId)
                  invalidateJobs(queryClient, detail.jobId)
                  invalidateTasks(queryClient, undefined, detail.jobId)
                  await refreshDetail()
                }}
              />
            )}
           </div>
          </section>
          )}
        </div>,
        document.body
      )}

      {editModal && createPortal(
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4"
          role="presentation"
        >
          <form
            className="w-full max-w-lg rounded-[var(--radius-2xl)] bg-white p-6 shadow-2xl"
            onClick={e => e.stopPropagation()}
            onSubmit={e => void handleSaveEdit(e)}
          >
            <h2 className="mb-4 text-lg font-bold">{t('jobs.editModal.title', 'Talebi Düzenle')}</h2>
            <div className="page-stack">
              <div className="form-group">
                <label className="form-label">{t('jobs.form.title', 'Başlık')}</label>
                <input
                  className="input"
                  value={editModal.title}
                  onChange={e => setEditModal(m => m && ({ ...m, title: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('jobs.form.description', 'Açıklama')} <span className="text-xs font-normal text-slate-400">(Max 400 karakter)</span> <span className="text-red-500">*</span></label>
                <RichTextEditor
                  value={editModal.description}
                  onChange={val => setEditModal(m => m && ({ ...m, description: val }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('jobs.form.priority', 'Öncelik')}</label>
                <select
                  className="input"
                  value={editModal.priority}
                  onChange={e => setEditModal(m => m && ({ ...m, priority: e.target.value }))}
                >
                  <option value="Low">{t('enum.priority.Low', 'Düşük')}</option>
                  <option value="Normal">{t('enum.priority.Normal', 'Normal')}</option>
                  <option value="High">{t('enum.priority.High', 'Yüksek')}</option>
                  <option value="VeryHigh">{t('enum.priority.VeryHigh', 'Çok Yüksek')}</option>
                  <option value="Critical">{t('enum.priority.Critical', 'Kritik')}</option>
                </select>
              </div>
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">{t('jobs.form.startDate', 'Başlangıç Tarihi')}</label>
                  <input
                    type="datetime-local"
                    className="input"
                    value={editModal.startDateUtc}
                    onChange={e => setEditModal(m => m && ({ ...m, startDateUtc: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('jobs.form.dueDate', 'Bitiş Tarihi')}</label>
                  <input
                    type="datetime-local"
                    className="input"
                    value={editModal.dueDateUtc}
                    onChange={e => setEditModal(m => m && ({ ...m, dueDateUtc: e.target.value }))}
                  />
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditModal(null)}>
                {t('common.cancel', 'İptal')}
              </Button>
              <Button type="submit" disabled={editSaving}>
                {editSaving ? t('common.saving', 'Kaydediliyor...') : t('common.save', 'Kaydet')}
              </Button>
            </div>
          </form>
        </div>,
        document.body
      )}
      {staffAssignModal && createPortal(
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4"
          role="presentation"
        >
          <div className="relative w-full max-w-sm rounded-[var(--radius-2xl)] bg-white p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
            <button type="button" onClick={() => setStaffAssignModal(null)} aria-label={t('common.close', 'Kapat')} className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600">
              <XIcon className="size-4" />
            </button>
            <h3 className="mb-3 border-b border-slate-200 pb-3 text-base font-bold text-slate-950">
              {staffAssignModal.approvalRequired && staffAssignModal.users.length === 0
                ? t('jobs.actions.approveOwner', 'Onayla')
                : t('jobs.actions.approveAndAssign', 'Onayla ve Personel Ata')}
            </h3>
            {staffAssignModal.requiresProjectConfirmation ? (
              <JobProjectConfirmationPrompt
                t={t}
                name="project-confirmation"
                decision={staffAssignModal.projectDecision}
                onDecisionChange={value => setStaffAssignModal(current => current ? { ...current, projectDecision: value } : current)}
              />
            ) : null}
            {staffAssignModal.showProjectNotice ? (
              <JobProjectDeclaredNotice t={t} />
            ) : null}
            {staffAssignModal.approvalRequired && staffAssignModal.users.length === 0 ? (
              <p className="mb-4 text-sm text-slate-600">
                {t('jobs.approveOwnerConfirm', 'Bu talebi onaylamak istediğinizden emin misiniz?')}
              </p>
            ) : (
              <>
            <p className="mb-4 text-sm text-slate-600">
              {t('jobs.actions.approveAndAssignHelp', 'Görevi atamak istediğiniz personeli seçiniz.')}
            </p>
            {staffAssignModal.users.length === 0 ? (
              <p className="mb-4 text-sm text-slate-400">{t('jobs.actions.noStaffFound', 'Birimde personel bulunamadı.')}</p>
            ) : (
              <div className="mb-4 flex max-h-48 flex-col gap-1 overflow-y-auto">
                {staffAssignModal.users.map(item => (
                  <label key={item.userId} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50">
                    {isIncomingRequestDetail ? (
                      <input
                        type="radio"
                        name="jobs-staff-assign-incoming"
                        className="size-4"
                        checked={staffAssignModal.selectedUserIds[0] === item.userId}
                        onChange={() => {
                          setStaffAssignModal(current => (
                            current ? { ...current, selectedUserIds: [item.userId] } : current
                          ))
                        }}
                      />
                    ) : (
                      <input
                        type="checkbox"
                        className="size-4 rounded"
                        checked={staffAssignModal.selectedUserIds.includes(item.userId)}
                        onChange={event => {
                          setStaffAssignModal(current => {
                            if (!current) return current
                            const selectedUserIds = event.target.checked
                              ? [...current.selectedUserIds, item.userId]
                              : current.selectedUserIds.filter(id => id !== item.userId)
                            return { ...current, selectedUserIds }
                          })
                        }}
                      />
                    )}
                    <span className="text-sm text-slate-800">
                      {item.displayName}
                      {staffAssignModal.selfRequestedOwnerUserId === item.userId && (
                        <span className="ml-1 font-semibold text-emerald-700">
                          {t('jobs.actions.selfRequestedOwner', '(Görevi kendisi yapmak istiyor)')}
                        </span>
                      )}
                    </span>
                  </label>
                ))}
              </div>
            )}
              </>
            )}
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant="success"
                disabled={staffAssignModal.saving
                  || (staffAssignModal.requiresProjectConfirmation && staffAssignModal.projectDecision === null)
                  // Personel listesi varsa personel seçilmeden Onayla basılamaz (#6abf9440).
                  || (staffAssignModal.users.length > 0 && staffAssignModal.selectedUserIds.length === 0)}
                onClick={() => void handleStaffAssignConfirm()}
              >
                {staffAssignModal.saving ? t('common.loading') : t('common.approve', 'Onayla')}
              </Button>
              <Button type="button" variant="secondary" disabled={staffAssignModal.saving} onClick={() => setStaffAssignModal(null)}>
                {t('common.cancel', 'Vazgeç')}
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}
      <ConfirmDialog state={confirmDialog} onClose={() => setConfirmDialog(null)} />
      {forwardModal && createPortal(
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4" role="presentation">
          <section className="relative w-full max-w-md rounded-[var(--radius-2xl)] bg-white p-6 shadow-2xl" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="forward-job-dialog-title">
            <button type="button" onClick={() => !forwardModal.saving && setForwardModal(null)} aria-label={t('common.close', 'Kapat')} className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600">
              <XIcon className="size-4" />
            </button>
            <h3 id="forward-job-dialog-title" className="mb-3 border-b border-slate-200 pb-3 text-base font-bold text-slate-950">
              {t('jobs.forward.title', 'Talebi Yönlendir')}
            </h3>
            <p className="mb-4 text-sm text-slate-600">
              {t('jobs.forward.selectDepartment', 'Talebi yönlendirmek istediğiniz birimi seçiniz.')}
            </p>
            <div className="mb-4">
              <label className="job-field-label" htmlFor="forward-target-dept">
                {t('jobs.form.targetDepartment', 'Talebin Gideceği Birim')} <span className="text-red-500">*</span>
              </label>
              <SingleSelectDropdown
                className="job-forward-dept-dropdown"
                triggerClassName="text-sm font-medium"
                searchable={(forwardModal.mode === 'returned' ? returnedForwardDepartmentOptions : forwardDepartmentOptions).length >= 7}
                options={forwardModal.mode === 'returned' ? returnedForwardDepartmentOptions : forwardDepartmentOptions}
                value={forwardModal.departmentId}
                onChange={departmentId => setForwardModal(current => (current ? { ...current, departmentId, error: null } : current))}
                placeholder={t('requests.create.targetDepartmentsPlaceholder', 'Departman seçiniz')}
              />
            </div>
            <div className="mb-4">
              <label className="job-field-label" htmlFor="forward-note">
                {t('jobs.forward.noteLabel', 'Talep Yönlendirme Notu')} <span className="text-red-500">*</span>
              </label>
              <textarea
                id="forward-note"
                className="field-textarea workflow-note-dialog__textarea"
                rows={3}
                maxLength={FORWARD_NOTE_MAX_LENGTH}
                value={forwardModal.note}
                onChange={event => setForwardModal(current => (current ? { ...current, note: event.target.value, error: null } : current))}
                placeholder={t('jobs.forward.notePlaceholder', 'Talep yönlendirme sebebini yazınız...')}
              />
              <div className="mt-0.5 text-right text-[0.7rem] text-slate-400">{forwardModal.note.length}/{FORWARD_NOTE_MAX_LENGTH}</div>
            </div>
            {forwardModal.error ? <div className="error mb-3">{forwardModal.error}</div> : null}
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                className={forwardModal.mode === 'returned'
                  ? 'bg-orange-600 text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50'
                  : 'bg-teal-700 text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50'}
                disabled={forwardModal.saving || !forwardModal.departmentId || !forwardModal.note.trim()}
                onClick={() => void handleForwardConfirm()}
              >
                {forwardModal.saving ? t('common.loading') : t('jobs.actions.forwardConfirm', 'Yönlendir')}
              </Button>
              <Button type="button" variant="secondary" disabled={forwardModal.saving} onClick={() => setForwardModal(null)}>
                {t('common.cancel', 'İptal')}
              </Button>
            </div>
          </section>
        </div>,
        document.body
      )}
      {returnToOperatorModal && createPortal(
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4" role="presentation">
          <section className="relative w-full max-w-md rounded-[var(--radius-2xl)] bg-white p-6 shadow-2xl" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="return-to-operator-dialog-title">
            <button type="button" onClick={() => !returnToOperatorModal.saving && setReturnToOperatorModal(null)} aria-label={t('common.close', 'Kapat')} className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600">
              <XIcon className="size-4" />
            </button>
            <h3 id="return-to-operator-dialog-title" className="mb-3 border-b border-slate-200 pb-3 text-base font-bold text-slate-950">
              {t('jobs.returnToOperator.title', 'Operatöre İade Et')}
            </h3>
            <p className="helper-copy mb-4 text-left" style={{ fontSize: '0.85rem' }}>
              {returnToOperatorModal.displayNumber ? (
                <>
                  <span className="font-semibold text-orange-600">{returnToOperatorModal.displayNumber}</span>
                  {' '}
                </>
              ) : null}
              {t('jobs.returnToOperator.help', 'Talebi operatöre iade etmek için neden belirtiniz.')}
            </p>
            <div className="mb-4">
              <label className="job-field-label" htmlFor="return-to-operator-reason">
                {t('jobs.returnToOperator.reasonLabel', 'İade Sebebi')} <span className="text-red-500">*</span>
              </label>
              <textarea
                id="return-to-operator-reason"
                className="field-textarea workflow-note-dialog__textarea"
                rows={3}
                maxLength={RETURN_TO_OPERATOR_REASON_MAX_LENGTH}
                value={returnToOperatorModal.reason}
                onChange={event => setReturnToOperatorModal(current => (current ? { ...current, reason: event.target.value, error: null } : current))}
                placeholder={t('jobs.returnToOperator.reasonPlaceholder', 'Operatöre iade nedenini yazınız...')}
              />
              <div className="mt-0.5 text-right text-[0.7rem] text-slate-400">{returnToOperatorModal.reason.length}/{RETURN_TO_OPERATOR_REASON_MAX_LENGTH}</div>
            </div>
            {returnToOperatorModal.error ? <div className="error mb-3">{returnToOperatorModal.error}</div> : null}
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                className="bg-orange-600 text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={returnToOperatorModal.saving || !returnToOperatorModal.reason.trim()}
                onClick={() => void handleReturnToOperatorConfirm()}
              >
                {returnToOperatorModal.saving ? t('common.loading') : t('jobs.actions.returnToOperator', 'Operatöre İade Et')}
              </Button>
              <Button type="button" variant="secondary" disabled={returnToOperatorModal.saving} onClick={() => setReturnToOperatorModal(null)}>
                {t('common.cancel', 'İptal')}
              </Button>
            </div>
          </section>
        </div>,
        document.body
      )}
      {cancelModal && createPortal(
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4" role="presentation">
          <section className="form-card page-stack relative w-full max-w-md" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="cancel-job-dialog-title">
            <button type="button" onClick={() => setCancelModal(null)} aria-label={t('common.close', 'Kapat')} className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600">
              <XIcon className="size-4" />
            </button>
            <h2 id="cancel-job-dialog-title" className="workflow-note-dialog__title">{t('jobs.actions.cancelJob', 'Talebi İptal Et')}</h2>
            <p className="helper-copy text-left" style={{ fontSize: '0.85rem' }}>
              {cancelModal.displayNumber ? (
                <>
                  <span className="font-semibold text-red-600">{cancelModal.displayNumber}</span>
                  {' '}
                </>
              ) : null}
              {t('jobs.actions.cancelJobHelp', 'Talebi iptal etmek için neden belirtiniz.')}
            </p>
            <label className="job-field">
              <span className="job-field-label">{t('tasks.actions.cancelReason', 'İptal Nedeni')} <span className="text-[10px] font-normal text-slate-400">(Max {CANCEL_JOB_REASON_MAX_LENGTH} karakter)</span> <span className="text-red-500">*</span></span>
              <textarea
                className="field-textarea workflow-note-dialog__textarea"
                rows={3}
                maxLength={CANCEL_JOB_REASON_MAX_LENGTH}
                value={cancelModal.reason}
                onChange={e => setCancelModal(m => m ? { ...m, reason: e.target.value, error: null } : null)}
                placeholder={t('tasks.actions.cancelReasonPlaceholder', 'İptal nedenini açıklayınız...')}
                autoFocus
              />
            </label>
            {cancelModal.error ? (
              <p className="text-sm font-medium text-red-600">{cancelModal.error}</p>
            ) : null}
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
        document.body
      )}
      {conversationModal && (
        <WhatsAppConversationModal
          socialMessageId={conversationModal.socialMessageId}
          citizenHandle={conversationModal.citizenHandle}
          citizenPhone={conversationModal.citizenPhone}
          citizenName={conversationModal.citizenName}
          onClose={() => setConversationModal(null)}
        />
      )}
    </div>
  )
}
