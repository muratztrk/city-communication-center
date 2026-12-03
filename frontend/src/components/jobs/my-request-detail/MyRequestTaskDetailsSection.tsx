import { FileText, Info, ListChecks } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../../context/AuthContext'
import { RichTextContent } from '../../ui/RichTextContent'
import { AttachmentImagePreviewButton } from '../../ui/AttachmentImagePreviewButton'
import { SimpleImageAttachmentIcon } from '../../ui/SimpleImageAttachmentIcon'
import { Button } from '../../ui/button'
import { ATTACHMENT_FILE_ACCEPT, isAllowedAttachmentFileName } from '../../../utils/attachmentAccept'
import { ATTACHMENT_MAX_TOTAL_BYTES, exceedsAttachmentTotalLimit, sumAttachmentBytes, sumFileSizes } from '../../../utils/attachmentLimits'
import type { JobDetail } from '../../../types/platform'
import { isCitizenRequestJob, requestLocationFieldLabel } from '../../../utils/citizenRequests'
import { shouldShowCitizenMessageApproverField } from '../../../utils/jobDetails'
import { getTaskDisplayStatus, getTaskStatusTone } from '../../../utils/localization'
import { formatDateTime, formatDueDateTime } from './format'
import { buildInProgressPeriodStep, type JobProcessStep } from './buildJobProcessSteps'
import { JobProcessTimeline, TimelineDateTimeValue } from './JobProcessTimeline'
import { MyRequestSectionHeading } from './MyRequestSectionHeading'
import { StackedFieldLabel, StackedFieldValue } from './StackedFieldValue'
import { StatusChangeTransition } from './StatusChangeTransition'
import { lowercaseFileExtension } from '../../../utils/fileNameDisplay'
import { CITIZEN_OUTBOUND_PENDING_VALUE_CLASS, buildCitizenOutboundEditorField, citizenOutboundOrPending, notesDiffer, omitCourtesyClosing, resolveCitizenCancelOutboundDisplay, resolveCitizenOutboundDisplay, resolveCompletionNoteEditSplit, stripAutoMessageNoteLabel } from '../../../utils/citizenOutboundDisplay'
import { richTextToPlainText } from '../../../utils/richText'

interface MyRequestTaskDetailsSectionProps {
  detail: JobDetail
  locale: string
  onDownloadTaskAttachment: (attachmentId: string, fileName: string) => void
  hidePlainDescription?: boolean
  citizenOutboundMessage?: string | null
  /** Mesajı Gönder anındaki onay notu — Tamamlama Notu (#2528). */
  citizenApprovalReleasedNote?: string | null
  /** Mesajı Onayla yapan kullanıcı (#3487/#3488). */
  citizenMessageApproverDisplayName?: string | null
  /** Vatandaşa giden mesajı düzenleyen operatör (#3655/#3656). */
  citizenOutboundEditorDisplayName?: string | null
  citizenOutboundRelayerDisplayName?: string | null
  /** Mesaj Onayı Bekleyen detay popup — onaylayan/outbound satırları gizle (#3519). */
  hideMessageApprovalPendingFields?: boolean
  /** Sms Onayı / e-Devlet Cevap Onayı, Onay Bekleyen: Görev Ekleri ve Ekle yok. */
  hideTaskAttachments?: boolean
  /** İade edilen iptal detayında vatandaş mesaj satırları yok (#3956). */
  hideCitizenOutboundFields?: boolean
  // Taleplerim'de standart kullanıcı için Adres Bilgileri, Süreç'in önünde ikinci kolon
  // olarak buraya taşınır; Süreç, Açıklama'nın yerine kayar (card #1549).
  addressColumnContent?: ReactNode
  canEditUnapprovedTaskAttachments?: boolean
  taskAttachmentEditorDisplayName?: string | null
  onUploadTaskAttachment?: (taskId: string, file: File) => Promise<void>
  onDeleteTaskAttachment?: (attachmentId: string) => Promise<void>
}

function notePlain(value?: string | null) {
  return richTextToPlainText(value ?? '').trim()
}

function getInlineAttachmentIcon(fileName: string) {
  return /\.(?:jpe?g|png)$/i.test(fileName) ? SimpleImageAttachmentIcon : FileText
}

function buildTaskProcessSteps(
  t: ReturnType<typeof useTranslation>['t'],
  task: JobDetail['tasks'][number],
  locale: string,
): JobProcessStep[] {
  const isCompleted = task.currentStatus === 'Completed'
  const isCancelled = task.currentStatus === 'Cancelled' || task.currentStatus === 'Rejected'
  const dueDateStep: JobProcessStep = {
    id: 'dueDate',
    label: t('tasks.columns.dueDate', 'Son Tarih'),
    displayValue: formatDueDateTime(task.dueDateUtc, locale),
    dateTimeUtc: task.dueDateUtc ?? null,
    state: isCompleted || isCancelled ? 'completed' : 'upcoming',
  }

  if (isCompleted) {
    const assigneeName = task.assignedUserDisplayName ?? task.ownerDisplayName ?? null
    return [
      {
        id: 'requestDate',
        label: t('tasks.columns.taskDate', 'Görev Tarihi'),
        displayValue: formatDateTime(task.createdAtUtc ?? null, locale),
        dateTimeUtc: task.createdAtUtc ?? null,
        state: 'completed',
      },
      {
        ...buildInProgressPeriodStep(
          t,
          locale,
          task.createdAtUtc,
          task.completedAtUtc,
          assigneeName,
          task.dueDateUtc,
        ),
        state: 'completed',
      },
      {
        id: 'completionDate',
        label: t('tasks.columns.completedAt', 'Tamamlanma Tarihi'),
        displayValue: formatDateTime(task.completedAtUtc ?? null, locale),
        dateTimeUtc: task.completedAtUtc ?? null,
        displayMeta: assigneeName?.trim() || undefined,
        state: 'terminal-success',
      },
      dueDateStep,
    ]
  }

  if (isCancelled) {
    const cancelledAtUtc = task.statusChangeHistory?.find(entry =>
      entry.toStatus === 'Cancelled' || entry.toStatus === 'Rejected',
    )?.changedAtUtc
      ?? task.updatedAtUtc
      ?? null
    const assigneeName = task.assignedUserDisplayName ?? task.ownerDisplayName ?? null
    return [
      {
        id: 'requestDate',
        label: t('tasks.columns.taskDate', 'Görev Tarihi'),
        displayValue: formatDateTime(task.createdAtUtc ?? null, locale),
        dateTimeUtc: task.createdAtUtc ?? null,
        state: 'completed',
      },
      {
        ...buildInProgressPeriodStep(t, locale, task.createdAtUtc, cancelledAtUtc, assigneeName, task.dueDateUtc),
        state: 'completed',
      },
      {
        id: 'cancelDate',
        label: t('tasks.columns.cancelledAt', 'İptal Tarihi'),
        displayValue: formatDateTime(cancelledAtUtc, locale),
        dateTimeUtc: cancelledAtUtc,
        displayMeta: assigneeName?.trim() || undefined,
        state: 'terminal-danger',
      },
      dueDateStep,
    ]
  }

  return [
    {
      id: 'requestDate',
      label: t('tasks.columns.taskDate', 'Görev Tarihi'),
      displayValue: formatDateTime(task.createdAtUtc ?? null, locale),
      dateTimeUtc: task.createdAtUtc ?? null,
      state: 'completed',
    },
    {
      id: 'status',
      label: t('tasks.columns.status', 'Durum'),
      displayValue: getTaskDisplayStatus(t, task),
      dateTimeUtc: null,
      // Son Tarihi Geçmiş → turuncu (#1644). Yapılmakta → mavi pending
      // (#1659; talep Süreç #1651 ile aynı).
      state: (task.dueDateUtc != null && new Date(task.dueDateUtc).getTime() < Date.now())
        ? 'current'
        : 'pending',
    },
    dueDateStep,
  ]
}

export function MyRequestTaskDetailsSection({
  detail,
  locale,
  onDownloadTaskAttachment,
  hidePlainDescription = false,
  citizenOutboundMessage,
  citizenApprovalReleasedNote,
  citizenMessageApproverDisplayName,
  citizenOutboundEditorDisplayName,
  citizenOutboundRelayerDisplayName,
  hideMessageApprovalPendingFields = false,
  hideTaskAttachments = false,
  hideCitizenOutboundFields = false,
  addressColumnContent,
  canEditUnapprovedTaskAttachments = false,
  taskAttachmentEditorDisplayName,
  onUploadTaskAttachment,
  onDeleteTaskAttachment,
}: MyRequestTaskDetailsSectionProps) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const approvalAttachmentInputRef = useRef<HTMLInputElement | null>(null)
  const [approvalAttachmentTaskId, setApprovalAttachmentTaskId] = useState<string | null>(null)
  const [approvalAttachmentBusy, setApprovalAttachmentBusy] = useState(false)
  const [approvalAttachmentError, setApprovalAttachmentError] = useState<string | null>(null)

  const handleApprovalAttachmentFiles = async (files: FileList | null) => {
    const taskId = approvalAttachmentTaskId
    const task = detail.tasks.find(item => item.taskId === taskId)
    if (!taskId || !files?.length || !onUploadTaskAttachment) return
    const incoming = Array.from(files)
    for (const file of incoming) {
      if (!isAllowedAttachmentFileName(file.name)) {
        setApprovalAttachmentError(t('attachments.errorType', 'Yalnızca resim (JPG, PNG), PDF ve Office dosyaları yüklenebilir.'))
        return
      }
      if (file.size > ATTACHMENT_MAX_TOTAL_BYTES) {
        setApprovalAttachmentError(t('attachments.errorSize', 'Dosya boyutu 5 MB\'ı aşamaz.'))
        return
      }
    }
    if (exceedsAttachmentTotalLimit(sumAttachmentBytes(task?.attachments ?? []), sumFileSizes(incoming))) {
      setApprovalAttachmentError(t('attachments.errorTotalSize', 'Dosyaların toplam boyutu 5 MB\'ı aşamaz.'))
      return
    }
    setApprovalAttachmentError(null)
    setApprovalAttachmentBusy(true)
    try {
      for (const file of incoming) {
        await onUploadTaskAttachment(taskId, file)
      }
    } catch (err) {
      setApprovalAttachmentError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setApprovalAttachmentBusy(false)
      setApprovalAttachmentTaskId(null)
      if (approvalAttachmentInputRef.current) approvalAttachmentInputRef.current.value = ''
    }
  }

  if (detail.tasks.length === 0) return null

  return (
    <section className="my-request-task-details form-card page-stack mb-5">
      <input
        ref={approvalAttachmentInputRef}
        type="file"
        accept={ATTACHMENT_FILE_ACCEPT}
        multiple
        className="hidden"
        disabled={approvalAttachmentBusy}
        onChange={event => void handleApprovalAttachmentFiles(event.target.files)}
      />
      <MyRequestSectionHeading icon={ListChecks} tone="primary">
        {t('tasks.detail.relatedTitle', 'İlgili Görev Detayları')}
      </MyRequestSectionHeading>
      <div className="space-y-3">
        {detail.tasks.map(task => {
          const taskLocationDepartment = task.ownerDepartmentName ?? detail.ownerDepartmentName
          const taskLocationCreator = detail.createdByDisplayName ?? task.createdByDisplayName
          const taskNoText = task.taskNumber != null ? `G-${task.taskNumberYear ?? new Date().getFullYear()}-${task.taskNumber}` : '—'
          const taskTypeBadge = task.jobSourceType === 'Routine'
            ? t('tasks.type.routine', 'Rutin')
            : t('tasks.type.assigned', 'Atanmış')
          const statusTone = task.currentStatus === 'Completed'
            ? 'text-emerald-600'
            : (task.currentStatus === 'Cancelled' || task.currentStatus === 'Rejected')
              ? 'text-red-600'
              : (task.currentStatus === 'Assigned' || task.currentStatus === 'InProgress')
                ? (getTaskStatusTone(task) === 'overdue' ? 'text-[#f97316]' : 'text-sky-500')
                : 'text-slate-900'
          const processSteps = buildTaskProcessSteps(t, task, locale)
          const dueDateContent = (
            <div className="flex flex-wrap items-center gap-2">
              <TimelineDateTimeValue utc={task.dueDateUtc} locale={locale} />
              {task.hasPendingExtraTimeRequest ? (
                <span className="text-xs font-bold text-amber-500">
                  {t('tasks.actions.extraTimePendingMarker', '(Ek süre talebi)')}
                </span>
              ) : null}
            </div>
          )

          const isCompletedTask = task.currentStatus === 'Completed'
          const isCancelledTask = task.currentStatus === 'Cancelled' || task.currentStatus === 'Rejected'
          const isPendingCloseApproval = task.currentStatus === 'PendingCloseApproval'
          const isCitizenTask = isCitizenRequestJob(detail)
          const showPostCompleteCitizenFields = isCompletedTask
            || isCancelledTask
            || (isPendingCloseApproval && isCitizenTask)
          const showCitizenApprover = !hideMessageApprovalPendingFields
            && isCitizenRequestJob(detail)
            && (isCompletedTask || isCancelledTask)
            && shouldShowCitizenMessageApproverField(user, citizenMessageApproverDisplayName)
          const citizenApproverValue = citizenMessageApproverDisplayName?.trim() || '—'
          const releasedPlain = notePlain(citizenApprovalReleasedNote)
          const taskNotesPlain = notePlain(task.notes)
          const outboundPlain = omitCourtesyClosing(resolveCitizenOutboundDisplay({
            citizenOutboundMessage,
            citizenApprovalReleasedNote,
          }) || stripAutoMessageNoteLabel(citizenOutboundMessage))
          const cancelNoteDisplay = task.revisionReason?.trim() || detail.cancelReason?.trim() || '—'
          // Operatör Sms Onayı task.Notes'u ezer; Tamamlama yöneticinin onay notu olmalı.
          // Released yokken canlı görev notuna ancak outbound yoksa (veya aynıysa) düş.
          // Mesaj Onayı Bekleyen: Görevlerim düzenlemesi Tamamlama Notu'nu günceller (#3966 r5).
          const preferLiveTaskNotes = canEditUnapprovedTaskAttachments || hideMessageApprovalPendingFields
          const completionNoteDisplay = (isCompletedTask || (isPendingCloseApproval && isCitizenTask))
            ? (preferLiveTaskNotes
              ? (taskNotesPlain || releasedPlain || '—')
              : (releasedPlain
                || (outboundPlain && notesDiffer(outboundPlain, taskNotesPlain) ? '—' : taskNotesPlain)
                || '—'))
            : ''
          const completionNoteEdit = resolveCompletionNoteEditSplit({
            originalNote: detail.citizenOriginalCompletionNote ?? citizenApprovalReleasedNote,
            updatedNote: detail.citizenUpdatedCompletionNote,
            editorName: detail.citizenCompletionNoteEditorDisplayName,
          })
          const completionCompareSource = isCompletedTask
            ? (releasedPlain || taskNotesPlain)
            : notePlain(task.revisionReason) || notePlain(detail.cancelReason)
          const fallbackOutboundNote = isCompletedTask
            ? (releasedPlain || taskNotesPlain)
            : (notePlain(task.revisionReason) || notePlain(detail.cancelReason))
          const rawOutbound = outboundPlain
          const displayedOutbound = isCancelledTask
            ? resolveCitizenCancelOutboundDisplay({
                citizenOutboundMessage,
                citizenApprovalReleasedNote,
              }, cancelNoteDisplay) || rawOutbound
            : rawOutbound
          const outboundValue = outboundPlain || fallbackOutboundNote
          const outboundDiffersFromCompletion = Boolean(
            displayedOutbound
            && notesDiffer(displayedOutbound, completionCompareSource),
          )
          const outboundIsAutoStatus = outboundValue.toLocaleLowerCase('tr').includes('talebinizin durumu')
          const outboundTone = outboundDiffersFromCompletion && !outboundIsAutoStatus
            ? 'outbound-diff' as const
            : 'completion' as const
          const outboundField = citizenOutboundOrPending(
            displayedOutbound,
            t('jobs.statusLabel.pendingApproval', 'Onay Bekleyen'),
          )
          const outboundEditorField = buildCitizenOutboundEditorField(
            citizenOutboundEditorDisplayName ?? detail.citizenOutboundEditorDisplayName,
            t,
            isCancelledTask,
            outboundField.pending,
            citizenOutboundRelayerDisplayName ?? detail.citizenOutboundRelayerDisplayName,
          )
          const primaryTerminalTaskId = detail.tasks.find(item =>
            item.currentStatus === 'Completed'
            || item.currentStatus === 'Cancelled'
            || item.currentStatus === 'Rejected',
          )?.taskId
          const showDescriptionCard = !hidePlainDescription
          // Açıklama yokken Görev Bilgileri + Süreç eşit kolonlarda; kartlar düşeyde eşit
          // yükseklikte (items-stretch) ve başlıklar üstte hizalı (cards #1634/#1635).
          const gridColsClass = addressColumnContent
            ? (showDescriptionCard
                ? 'lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,1fr)]'
                : 'lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)]')
            : (showDescriptionCard
                ? 'lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,1fr)]'
                : 'lg:grid-cols-2')

          return (
            <div key={task.taskId} className={`grid items-stretch gap-4 ${gridColsClass}`}>
              {/* Görev no + tip rozeti absolute: başlık border'ı tek satır yüksekliğinde
                  kalır, Süreç ile hizalı; border başlık metninin hemen altında (card #1664 reopen). */}
              <div className="relative flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4">
                <div className="pointer-events-none absolute right-4 top-4 z-[1] flex max-w-[46%] flex-col items-end gap-1 text-right">
                  <span className="max-w-full break-words text-xs font-semibold leading-tight text-slate-500">{taskNoText}</span>
                  <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-bold leading-tight text-orange-600">{taskTypeBadge}</span>
                </div>
                <MyRequestSectionHeading icon={Info} className="w-full pr-[7.5rem]">
                  {t('tasks.detail.taskInfo', 'Görev Bilgileri')}
                </MyRequestSectionHeading>
                <div className="my-request-detail-fields divide-y divide-slate-100">
                  {[
                    {
                      // Talep yeri (birim) üst, oluşturan personel alt satırda (card #1544).
                      // Vatandaş talebinde Talebi Yönlendiren: masaüstünde durur, mobilde yok (#3253).
                      key: 'task-location',
                      label: isCitizenRequestJob(detail)
                        ? requestLocationFieldLabel(detail, t)
                        : (
                          <>
                            <span className="hidden lg:inline">{requestLocationFieldLabel(detail, t)}</span>
                            <StackedFieldLabel
                              className="lg:hidden"
                              top={t('jobs.detail.requestLocation', 'Talep Yeri')}
                              bottom={t('tasks.columns.createdBy', 'Oluşturan')}
                            />
                          </>
                        ),
                      value: <StackedFieldValue top={taskLocationDepartment} bottom={taskLocationCreator} />,
                      rowClass: `job-detail-field-row--task-location${isCitizenRequestJob(detail) ? ' job-detail-field-row--request-router' : ''}`,
                    },
                    ...(task.jobSourceType !== 'Routine'
                      ? [{ label: t('tasks.detail.assigningManager', 'Görevi Atayan Yönetici'), value: task.assigningManagerDisplayName ?? '—' }]
                      : []),
                    { label: t('tasks.columns.owner', 'Görevi Yapan'), value: task.assignedUserDisplayName ?? task.ownerDisplayName ?? task.assignedDepartmentName ?? '—' },
                    ...(showCitizenApprover && isCompletedTask
                      ? [{
                          label: t('tasks.detail.completionNoteApprover', 'Tamamlama Notu Onaylayan'),
                          value: citizenApproverValue,
                        }]
                      : []),
                    ...(isCompletedTask || (isPendingCloseApproval && isCitizenTask)
                      ? (completionNoteEdit
                        ? [
                            {
                              label: t('tasks.actions.completionNote', 'Tamamlama Notu'),
                              value: completionNoteEdit.original,
                            },
                            {
                              label: t('tasks.detail.updatedCompletionNote', 'Güncellenen Tamamlama Notu'),
                              value: completionNoteEdit.updated,
                              tone: 'completion' as const,
                            },
                            {
                              label: t('tasks.detail.completionNoteEditor', 'Tamamlama Notu Güncelleyen'),
                              value: completionNoteEdit.editor || '—',
                              tone: 'completion' as const,
                            },
                          ]
                        : [{
                            label: t('tasks.actions.completionNote', 'Tamamlama Notu'),
                            value: completionNoteDisplay,
                            // Etiket + değer yeşil (card #1638).
                            tone: 'completion' as const,
                          }])
                      : isCancelledTask
                        ? [
                            ...(showCitizenApprover
                              ? [{
                                  label: t('tasks.detail.cancelNoteApprover', 'İptal Notu Onaylayan'),
                                  value: citizenApproverValue,
                                }]
                              : []),
                            {
                              label: t('tasks.detail.cancelNote', 'İptal Notu'),
                              value: cancelNoteDisplay,
                              tone: 'cancel' as const,
                            },
                          ]
                        : []),
                    ...(isCitizenRequestJob(detail)
                      && !hideCitizenOutboundFields
                      && showPostCompleteCitizenFields
                      && (
                        (isCompletedTask || isCancelledTask) && task.taskId === primaryTerminalTaskId
                        || (isPendingCloseApproval && isCitizenTask)
                      )
                      ? [
                          {
                            label: t('citizenDirectory.citizenOutboundMessage', 'Vatandaşa Giden Mesaj'),
                            value: outboundField.value,
                            tone: (outboundField.pending
                              ? 'outbound-pending'
                              : isCancelledTask
                                ? 'cancel'
                                : outboundDiffersFromCompletion ? outboundTone : 'completion') as 'cancel' | 'completion' | 'outbound-diff' | 'outbound-pending',
                            fullRow: true as const,
                          },
                          ...(outboundEditorField
                            ? [{
                                label: outboundEditorField.label,
                                value: outboundEditorField.value,
                                fullRow: true as const,
                              }]
                            : []),
                        ]
                      : []),
                    ...(task.jobSourceType !== 'Routine' && (task.statusChangeHistory?.length ?? 0) > 0
                      ? [{
                          label: t('tasks.detail.statusChangeHistory', 'Durum Değişikliği'),
                          value: (() => {
                            const history = task.statusChangeHistory!
                            const firstChange = history[history.length - 1]
                            const lastChange = history[0]
                            const firstStatus = firstChange.fromStatus ?? firstChange.toStatus
                            return (
                              <StatusChangeTransition
                                fromStatus={firstStatus}
                                toStatus={lastChange.toStatus}
                                fromAtUtc={firstChange.changedAtUtc}
                                toAtUtc={lastChange.changedAtUtc}
                                locale={locale}
                              />
                            )
                          })(),
                        }]
                      : []),
                    ...(task.jobSourceType !== 'Routine' && (task.statusChangeHistory?.length ?? 0) > 0
                      ? [{
                          label: t('tasks.detail.statusChangeReason', 'Durum Değişikliği Nedeni'),
                          value: task.statusChangeHistory![0].reason ?? '—',
                        }]
                      : []),
                    // Görevlerim'in kendi görünümünde rutin görevler için ayrı, her zaman görünen bir
                    // Ekler/Fotoğraflar kartı var; bu paylaşılan "Görev Detayları" bileşeninde öyle bir
                    // kart yok — rutin dışlaması burada uygulanmaz, aksi halde tamamlanmış/iptal rutin
                    // görevin ekleri hiçbir yerde görünmez olurdu (codex review, card #1548 regresyonu).
                    ...(() => {
                      if (hideTaskAttachments) return []
                      const taskAttachments = task.attachments ?? []
                      const canEditAttachments = canEditUnapprovedTaskAttachments
                        && Boolean(onUploadTaskAttachment && onDeleteTaskAttachment)
                        && (task.currentStatus === 'Completed' || task.currentStatus === 'Cancelled')
                      const showAttachments = (task.currentStatus === 'Completed' || task.currentStatus === 'Cancelled')
                        && (taskAttachments.length > 0 || canEditAttachments)
                      if (!showAttachments) return []
                      const rows: { label: string; value: ReactNode }[] = [{
                          label: t('attachments.taskSectionTitle', 'Görev Ekleri'),
                          value: (
                            <div className="flex w-full flex-col items-end gap-1">
                              {taskAttachments.map(attachment => {
                                const AttachmentIcon = getInlineAttachmentIcon(attachment.fileName)
                                return (
                                  <div key={attachment.attachmentId} className="inline-flex max-w-full items-center gap-1">
                                  <button
                                    type="button"
                                    className="inline-flex min-w-0 max-w-full items-center gap-1 text-[11px] text-blue-700 hover:text-blue-800"
                                    onClick={() => onDownloadTaskAttachment(attachment.attachmentId, attachment.fileName)}
                                  >
                                    <AttachmentIcon className="size-3 shrink-0" aria-hidden="true" />
                                    <span className="truncate">{lowercaseFileExtension(attachment.fileName)}</span>
                                  </button>
                                  <AttachmentImagePreviewButton
                                    attachmentId={attachment.attachmentId}
                                    fileName={attachment.fileName}
                                    ownerKind="task"
                                    className="h-6 shrink-0 px-1.5 text-[10px]"
                                  />
                                  {canEditAttachments ? (
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="destructive"
                                      className="h-6 min-w-[2.75rem] shrink-0 px-2.5 text-[10px]"
                                      disabled={approvalAttachmentBusy}
                                      onClick={() => {
                                        void (async () => {
                                          setApprovalAttachmentError(null)
                                          setApprovalAttachmentBusy(true)
                                          try {
                                            await onDeleteTaskAttachment?.(attachment.attachmentId)
                                          } catch (err) {
                                            setApprovalAttachmentError(err instanceof Error ? err.message : t('common.error'))
                                          } finally {
                                            setApprovalAttachmentBusy(false)
                                          }
                                        })()
                                      }}
                                    >
                                      {t('common.delete', 'Sil')}
                                    </Button>
                                  ) : null}
                                  </div>
                                )
                              })}
                              {canEditAttachments ? (
                                <div className="flex flex-col items-end gap-1">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="secondary"
                                    className="h-6 min-w-[2.75rem] px-2.5 text-[10px]"
                                    disabled={approvalAttachmentBusy}
                                    onClick={() => {
                                      setApprovalAttachmentTaskId(task.taskId)
                                      approvalAttachmentInputRef.current?.click()
                                    }}
                                  >
                                    {t('common.add', 'Ekle')}
                                  </Button>
                                  {approvalAttachmentError ? (
                                    <p className="text-xs font-medium text-red-600">{approvalAttachmentError}</p>
                                  ) : null}
                                </div>
                              ) : null}
                            </div>
                          ),
                        }]
                      if (taskAttachments.length > 0 && taskAttachmentEditorDisplayName?.trim()) {
                        rows.push({
                          label: t('attachments.taskEditor', 'Görev Eki Düzenleyen'),
                          value: taskAttachmentEditorDisplayName.trim(),
                        })
                      }
                      return rows
                    })(),
                  ].map((row) => {
                    const tone = 'tone' in row ? row.tone : undefined
                    const fullRow = 'fullRow' in row && row.fullRow
                    const rowClass = 'rowClass' in row ? row.rowClass : ''
                    return (
                    <div key={'key' in row ? row.key : String(row.label)} className={`job-detail-field-row job-detail-field-row--request-info${fullRow ? ' job-detail-field-row--full' : ''}${rowClass ? ` ${rowClass}` : ''}`}>
                      <div className={`job-detail-field-row__label ${tone === 'cancel' || tone === 'outbound-diff' ? 'text-red-600' : tone === 'completion' ? 'text-emerald-600' : ''}`}>{row.label}</div>
                      <div className={`job-detail-field-row__value ${tone === 'outbound-pending' ? `${CITIZEN_OUTBOUND_PENDING_VALUE_CLASS} citizen-terminal-note-value--end` : ''}${tone === 'cancel' || tone === 'outbound-diff' || tone === 'completion' ? 'citizen-terminal-note-value ' : ''}${tone === 'cancel' || tone === 'outbound-diff' || tone === 'completion' || tone === 'outbound-pending' ? 'citizen-terminal-note-value--end ' : ''}${tone === 'cancel' || tone === 'outbound-diff' ? 'text-red-600' : tone === 'completion' ? 'text-emerald-600' : tone === 'outbound-pending' ? '' : typeof row.value === 'string' ? 'text-slate-900' : ''}`}>{row.value}</div>
                    </div>
                    )
                  })}
                </div>
              </div>
              {addressColumnContent && (
                <div className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4">
                  {addressColumnContent}
                </div>
              )}
              {showDescriptionCard && <div className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4">
                <MyRequestSectionHeading icon={FileText}>
                  {t('tasks.detail.description', 'Açıklama')}
                </MyRequestSectionHeading>
                <RichTextContent
                  value={task.description?.trim() ? task.description : detail.description}
                  emptyText={t('tasks.detail.noDescription', 'Açıklama yok')}
                  className="rich-text-content text-sm leading-6 text-slate-900"
                />
              </div>}
              <div className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4">
                {/* Açıklama gösterilen yüzeylerde Süreç'in önünde kalır; terminal not Görev Bilgileri'ndedir. */}
                <JobProcessTimeline
                  steps={processSteps}
                  locale={locale}
                  statusContent={(
                    <span className={`inline ${statusTone}`}>
                      {getTaskDisplayStatus(t, task)}
                    </span>
                  )}
                  inProgressAssigneeName={task.assignedUserDisplayName ?? task.ownerDisplayName ?? null}
                  dueDateContent={dueDateContent}
                  showOverdueYesNo
                  overdueDueDateUtc={task.dueDateUtc}
                  overdueJobStatus={task.currentStatus}
                  overdueCompletedAtUtc={task.completedAtUtc}
                  overdueUpdatedAtUtc={task.updatedAtUtc}
                />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
