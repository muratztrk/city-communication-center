import { ClipboardList, FileText, Info } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ReactNode } from 'react'
import type { TFunction } from 'i18next'
import { DateTimePicker } from '../../ui/date-time-picker'
import { clampDueDatePickerValue, earliestDueDatePickerValue } from '../../../utils/dateTimePicker'
import { Button } from '../../ui/button'
import { RichTextContent } from '../../ui/RichTextContent'
import { RichTextEditor } from '../../ui/RichTextEditor'
import { SingleSelectDropdown } from '../../ui/single-select-dropdown'
import { RequestTagPicker } from '../../RequestTagDialog'
import { api } from '../../../api/client'
import type { MyRequestEditDraft } from './myRequestEditDraft'
import type { JobDetail, RequestTag, SocialMessage } from '../../../types/platform'
import { useAuth } from '../../../context/AuthContext'
import { useWeekendSlaDueDateMin } from '../../../hooks/useWeekendSlaDueDateMin'
import { shouldShowJobStatusActorName, formatJobAssigneeNames, isCancelledCitizenRequestWithoutTasks } from '../../../utils/jobDetails'
import { CITIZEN_OUTBOUND_PENDING_VALUE_CLASS, buildCitizenOutboundEditorField, citizenOutboundOrPending, resolveCitizenCancelOutboundDisplay } from '../../../utils/citizenOutboundDisplay'
import { hasCitizenRequestManagerRole } from '../../../utils/roleAccess'
import { buildJobProcessSteps, isJobRecoveredFromCancellation } from './buildJobProcessSteps'
import { JobProcessTimeline, TimelineDateTimeValue } from './JobProcessTimeline'
import { DueDateEditorsHint } from './DueDateEditorsHint'
import { buildMyRequestDetailFields } from './myRequestDetailFields'
import type { MyRequestDetailField } from './myRequestDetailFields'
import { MyRequestSectionHeading } from './MyRequestSectionHeading'
import { formatDateTime } from './format'
import { getPriorityColorClass, getPriorityLabel, getSocialChannelLabel, formatOverdueInProgressStatus } from '../../../utils/localization'
import { prioritySelectOptions } from '../../../utils/formDropdownOptions'
import { JobProjectValue } from '../../../utils/jobProjectDisplay'
import { shouldShowJobProjectField } from '../../../utils/jobProjectLabel'
import { normalizeTitleCaseField } from '../../../utils/textNormalization'
import { formatJobDisplayNumberText } from '../../../utils/requestNumberText'
import { formatCitizenRequestNumber, isCitizenRequestJob } from '../../../utils/citizenRequests'
import { sanitizeMobilePhoneInput } from '../../../utils/phoneNormalization'
import { getChannelLabelColor } from '../../../utils/channelColors'
import { ChannelIcon } from '../../ui/channel-icon'

function isOverdueProcessStatus(t: TFunction, label: string): boolean {
  return label === formatOverdueInProgressStatus(t)
    || label === t('jobs.statusLabel.overdue', 'Geciken')
}

export interface DetailDueDateEditState {
  jobId: string
  value: string
  saving: boolean
  mode: 'picking' | 'confirm'
}

export interface JobExtraTimeReviewState {
  jobId: string
  taskId: string
  proposedDueDateUtc: string | null
  loading: boolean
  saving: boolean
}

interface MyRequestInfoFieldsListProps {
  fields: MyRequestDetailField[]
  detail: JobDetail
  t: TFunction
  isEditing?: boolean
  editDraft?: MyRequestEditDraft
  onEditDraftChange?: (patch: Partial<MyRequestEditDraft>) => void
  priorityOptions?: { value: string; label: string }[]
  separatePriorityProjectRows?: boolean
  hidePriorityRow?: boolean
  hideProjectRow?: boolean
  /** Çağrı kanalı: Vatandaş Adı / Telefon No düzenlenebilir (#6a6d903e). */
  canEditCitizenContact?: boolean
  // Görevlerim popup'ında (İlgili Talep Detayları) Ekler/Fotoğraflar artık ayrı kart değil,
  // Öncelik/Proje mi? satırının hemen altında aynı hizada gösterilir (card #1481). Talep Ekleri'nden
  // sonra veri varsa Yönetici Notu satırı da aynı listede eklenebilir (card #1538).
  extraTrailingRows?: { label: ReactNode; value: ReactNode }[]
  /** Vatandaş Talepleri Düzenle: Talep Etiketi sağa, menü = tetikleyici (#3597). */
  operatorSocialEdit?: boolean
}

export function MyRequestInfoFieldsList({
  fields,
  detail,
  t,
  isEditing = false,
  editDraft,
  onEditDraftChange,
  priorityOptions,
  separatePriorityProjectRows = false,
  hidePriorityRow = false,
  hideProjectRow = false,
  canEditCitizenContact = false,
  extraTrailingRows,
  operatorSocialEdit = false,
}: MyRequestInfoFieldsListProps) {
  const priorityLabel = t('jobs.columns.priority', 'Öncelik')
  const categoryLabel = t('social.label', 'Talep Etiketi')
  const hideProject = hideProjectRow || isCitizenRequestJob(detail) || !shouldShowJobProjectField(detail)
  const citizenContactLabel = t('jobs.detail.citizenNamePhone', 'Vatandaş Adı / Telefon No')
  const [requestTags, setRequestTags] = useState<RequestTag[]>([])

  useEffect(() => {
    if (!isEditing) return
    void api.getRequestTags().then(setRequestTags).catch(() => setRequestTags([]))
  }, [isEditing])

  return (
    <div className="my-request-detail-fields divide-y divide-slate-100">
      {fields.filter(field => !(hidePriorityRow && field.label === priorityLabel)).map((field, index) => (
        <div key={typeof field.label === 'string' ? field.label : `field-${index}`} className={`job-detail-field-row job-detail-field-row--request-info${field.rowClass ? ` ${field.rowClass}` : ''}`}>
          <div className="job-detail-field-row__label">{field.label}</div>
          <div className={`job-detail-field-row__value ${field.highlight ? 'text-orange-500' : ''}`}>
            {isEditing && editDraft && onEditDraftChange && field.label === priorityLabel ? (
              <SingleSelectDropdown
                openUp
                className="my-request-detail-edit-control my-request-detail-edit-control--priority"
                triggerClassName="font-semibold"
                menuScrollClassName="dropdown-menu-scroll--compact my-request-edit-priority-menu"
                options={priorityOptions ?? []}
                value={editDraft.priority}
                onChange={priority => onEditDraftChange({ priority })}
                placeholder={t('jobs.form.priority', 'Öncelik')}
              />
            ) : isEditing && editDraft && onEditDraftChange && field.label === categoryLabel ? (
              <div className={`my-request-detail-edit-control my-request-detail-edit-control--request-tag flex w-full ${operatorSocialEdit ? 'justify-end' : 'justify-start'}`}>
                <RequestTagPicker
                  tags={requestTags}
                  selectedName={editDraft.category || null}
                  onSelect={name => onEditDraftChange({ category: name })}
                  onClear={() => onEditDraftChange({ category: '' })}
                  matchTriggerWidth={operatorSocialEdit}
                />
              </div>
            ) : isEditing && editDraft && onEditDraftChange && canEditCitizenContact && field.label === citizenContactLabel ? (
              <div className="flex w-full flex-col gap-1.5">
                <input
                  className="field-input font-semibold"
                  value={editDraft.citizenName}
                  maxLength={50}
                  placeholder={t('settings.citizen.citizenNamePlaceholder', 'Vatandaş ismi')}
                  onChange={event => onEditDraftChange({ citizenName: event.target.value })}
                />
                <input
                  className="field-input text-sm text-slate-600"
                  value={editDraft.citizenPhone}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="5XXXXXXXXX"
                  onChange={event => onEditDraftChange({
                    citizenPhone: sanitizeMobilePhoneInput(event.target.value, editDraft.citizenPhone),
                  })}
                />
              </div>
            ) : (
              field.value
            )}
          </div>
        </div>
      ))}
      {!isEditing && (separatePriorityProjectRows || hidePriorityRow || hideProject ? (
        <>
          {!hidePriorityRow ? (
            <div className="job-detail-field-row job-detail-field-row--request-info">
              <div className="job-detail-field-row__label">{t('jobs.columns.priority', 'Öncelik')}</div>
              <div className="job-detail-field-row__value">
                <span className={`${getPriorityColorClass(detail.priority)} ${detail.priority === 'High' || detail.priority === 'VeryHigh' || detail.priority === 'Critical' ? 'font-extrabold' : 'font-semibold'}`}>
                  {getPriorityLabel(t, detail.priority)}
                </span>
              </div>
            </div>
          ) : null}
          {!hideProject ? (
            <div className="job-detail-field-row job-detail-field-row--request-info">
              <div className="job-detail-field-row__label">{t('jobs.columns.project', 'Proje mi')}</div>
              <div className="job-detail-field-row__value"><JobProjectValue job={detail} t={t} /></div>
            </div>
          ) : null}
        </>
      ) : (
        <div className="job-detail-field-row job-detail-field-row--request-info">
          <div className="job-detail-field-row__label">{t('jobs.detail.priorityProject', 'Öncelik / Proje mi')}</div>
          <div className="job-detail-field-row__value">
            <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <span className={`${getPriorityColorClass(detail.priority)} ${detail.priority === 'High' || detail.priority === 'VeryHigh' || detail.priority === 'Critical' ? 'font-extrabold' : ''}`}>{getPriorityLabel(t, detail.priority)}</span>
              <span className="job-process-timeline__datetime-bullet" aria-hidden="true" />
              <JobProjectValue job={detail} t={t} />
            </span>
          </div>
        </div>
      ))}
      {!isEditing && extraTrailingRows?.map((row, index) => (
        <div key={index} className="job-detail-field-row job-detail-field-row--request-info">
          <div className="job-detail-field-row__label">{row.label}</div>
          <div className="job-detail-field-row__value">{row.value}</div>
        </div>
      ))}
    </div>
  )
}

interface MyRequestDetailMainCardProps {
  detail: JobDetail
  locale: string
  citizenSourceMessage?: SocialMessage | null
  detailStatusClass: string
  statusContent: ReactNode
  sectionTitle?: ReactNode
  statusLabel?: ReactNode
  statusNoteContent?: ReactNode
  requestNumberSuffix?: ReactNode
  extraFields?: MyRequestDetailField[]
  // Görevlerim popup'ında (İlgili Talep Detayları) atanan kişi Görev Bilgileri'nde zaten
  // gösterildiği için tekrar edilmez (card #1446).
  includeAssigneeField?: boolean
  // Taleplerim'e özgü konum/oluşturan stack'i ve hedef birim/görevi yapan ayrımı (cards #1460/#1592).
  useMyRequestsFieldLayout?: boolean
  // Görevlerim popup'ında (İlgili Talep Detayları) talep başlığı metni başlık alanından
  // kaldırılıp Talep Bilgileri listesine taşınır (card #1444).
  hideTitleText?: boolean
  // Görevlerim popup'ında (İlgili Talep Detayları) orta sütuna Talep Bilgileri yerine
  // Adres Bilgileri gösterilir (card #1449).
  middleColumnOverride?: ReactNode
  /** Bilgilendirme talebinde Adres Bilgileri sütunu yoktur. */
  hideMiddleColumn?: boolean
  // Görevlerim popup'ında (İlgili Talep Detayları) sol sütunda açıklama yerine Talep Bilgileri
  // gösterilir (card #1444 tekrarı).
  leftColumnBelowHeading?: ReactNode
  // Görevlerim popup'ında (İlgili Talep Detayları) 3 sütun tek bir çerçeve içinde iç bölücülerle
  // değil, Yönetici Notu'ndaki gibi 3 ayrı kutucuk kart olarak gösterilir (card #1475).
  boxedColumns?: boolean
  canChangeDueDate: boolean
  detailDueDateEdit: DetailDueDateEditState | null
  onOpenDueDateEdit: () => void
  onCloseDueDateEdit: () => void
  onDueDateChange: (value: string) => void
  onDueDateSave: () => void
  // Talep detayında ek süre talebini yöneticinin karara bağlaması için (card #1404).
  jobExtraTimeReview?: JobExtraTimeReviewState | null
  onOpenExtraTimeReview?: () => void
  onExtraTimeDecision?: (decision: 'approve' | 'reject') => void
  onCancelExtraTimeReview?: () => void
  isEditing?: boolean
  editDraft?: MyRequestEditDraft
  onEditDraftChange?: (patch: Partial<MyRequestEditDraft>) => void
  // Taleplerim'de standart kullanıcı için Talep Ekleri / Yönetici Notu, Öncelik-Proje satırının
  // altında Talep Bilgileri listesine satır olarak eklenir (card #1549, Görevlerim #1481/#1538 deseni).
  infoExtraTrailingRows?: { label: ReactNode; value: ReactNode }[]
  separatePriorityProjectRows?: boolean
  priorityInInfoHeader?: boolean
  hideProjectRow?: boolean
  /** Görevlerim/Birimdeki/Personel popup İlgili Talep: sahip onay katmanını her zaman göster (card #1654). */
  forceShowOwnerApproval?: boolean
  /** Görev oluşmadan iptal edilen VT — Talep Bilgileri kırmızı notlar (#3490). */
  citizenOutboundMessage?: string | null
  citizenOutboundEditorDisplayName?: string | null
  citizenOutboundRelayerDisplayName?: string | null
  /** Operatör + Vatandaş Talepleri Düzenle: yalnız öncelik/etiket (#3597). */
  operatorSocialEdit?: boolean
  /** İade edilen talep detayında hedef/iade alanları (#3686). */
  returnedRequestDetail?: boolean
  /** VT Düzenle: yalnız İşleme Alındı (görev yok) başlık/açıklama (#6ab120c). */
  canEditSocialTitleDescription?: boolean
}

export function MyRequestDetailMainCard({
  detail,
  locale,
  citizenSourceMessage,
  detailStatusClass,
  statusContent,
  sectionTitle,
  statusLabel,
  statusNoteContent,
  requestNumberSuffix,
  extraFields,
  includeAssigneeField = true,
  useMyRequestsFieldLayout = false,
  hideTitleText = false,
  middleColumnOverride,
  hideMiddleColumn = false,
  leftColumnBelowHeading,
  boxedColumns = false,
  canChangeDueDate,
  detailDueDateEdit,
  onOpenDueDateEdit,
  onCloseDueDateEdit,
  onDueDateChange,
  onDueDateSave,
  jobExtraTimeReview,
  onOpenExtraTimeReview,
  onExtraTimeDecision,
  onCancelExtraTimeReview,
  isEditing = false,
  editDraft,
  onEditDraftChange,
  infoExtraTrailingRows,
  separatePriorityProjectRows = false,
  priorityInInfoHeader = false,
  hideProjectRow = false,
  forceShowOwnerApproval = false,
  operatorSocialEdit = false,
  returnedRequestDetail = false,
  canEditSocialTitleDescription = false,
  citizenOutboundMessage,
  citizenOutboundEditorDisplayName,
  citizenOutboundRelayerDisplayName,
}: MyRequestDetailMainCardProps) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const weekendDueMin = useWeekendSlaDueDateMin()
  const isManagerLike = user?.role === 'Manager' || user?.role === 'SystemAdmin'
  const canShowRequestLabel = operatorSocialEdit
    || user?.role === 'Operator'
    || hasCitizenRequestManagerRole(user)
  const showCitizenRequestLabel = operatorSocialEdit
    ? (isEditing || Boolean(citizenSourceMessage?.category?.trim()))
    : canShowRequestLabel && (isEditing || Boolean(citizenSourceMessage?.category?.trim()))
  // Manager/Reporter Taleplerim'de sahip onayını gizler; görev popup İlgili Talep'te gösterilir (#1654).
  // Birim dışı talepte yönetici oluşturmuş olsa da katman durur (#3309 / T-2026-665).
  const hideOwnerApproval = forceShowOwnerApproval
    ? false
    : (detail.requestType === 'ExternalUnit' && !isCitizenRequestJob(detail))
      ? false
      : (isManagerLike || user?.role === 'Reporter')
  // Talep detayında bekleyen ek süre isteği yönetici tarafından karara bağlanabilir (card #1404).
  const hasPendingExtraTime = (detail.tasks ?? []).some(task => task.hasPendingExtraTimeRequest)
  const canReviewExtraTime = isManagerLike && hasPendingExtraTime && Boolean(onOpenExtraTimeReview)
  const isExtraTimeReviewOpen = jobExtraTimeReview?.jobId === detail.jobId
  const titleLabel = t('jobs.form.title', 'Talep Başlığı')
  const priorityLabel = t('jobs.columns.priority', 'Öncelik')
  const requestNoLabel = t('jobs.columns.requestNo', 'Talep No')
  const citizenRequestNoLabel = t('jobs.detail.citizenRequestNo', 'Vatandaş Talep No')
  const projectLabel = t('jobs.form.isProject', 'Proje mi')
  const fields = useMemo(
    () => buildMyRequestDetailFields(
      detail,
      t,
      locale,
      citizenSourceMessage,
      requestNumberSuffix,
      extraFields,
      includeAssigneeField,
      useMyRequestsFieldLayout,
      showCitizenRequestLabel,
      { returnedRequestDetail },
    ),
    [citizenSourceMessage, detail, extraFields, includeAssigneeField, locale, requestNumberSuffix, returnedRequestDetail, showCitizenRequestLabel, t, useMyRequestsFieldLayout],
  )
  const visibleFields = fields.filter(field => {
    if (field.label === titleLabel) return false
    if (typeof field.label === 'string' && [requestNoLabel, citizenRequestNoLabel].includes(field.label)) return false
    if (!isEditing && typeof field.label === 'string' && [priorityLabel, projectLabel].includes(field.label)) return false
    return true
  })
  const steps = useMemo(() => buildJobProcessSteps(t, detail, locale, {
    hideOwnerApproval,
    // İlgili Talep / personel Taleplerim: sahip onay adımı Durum'dan önce (card #1636).
    ownerApprovalBeforeStatus: !hideOwnerApproval,
    showPendingTargetApprovalAfterStatus: !hideOwnerApproval,
  }), [t, detail, locale, hideOwnerApproval])
  const priorityOptions = useMemo(() => prioritySelectOptions(t), [t])
  const requestTypeText = isCitizenRequestJob(detail)
    ? t('jobs.detail.citizenRequest', 'Vatandaş Talebi')
    : detail.requestType === 'ExternalUnit'
      ? t('jobs.requestType.external', 'Birim Dışı')
      : t('jobs.requestType.internal', 'Birim İçi')
  const showCancelledWithoutTaskNotes = isCancelledCitizenRequestWithoutTasks(detail)
  const showCancelledWithTaskNotes = isCitizenRequestJob(detail)
    && (detail.status === 'Cancelled' || detail.status === 'Rejected')
    && (detail.tasks?.length ?? 0) > 0
  const cancelledWithoutTaskNote = detail.cancelReason?.trim() || '—'
  const outboundMessage = citizenOutboundMessage ?? detail.citizenOutboundMessage
  const outboundEditorName = citizenOutboundEditorDisplayName ?? detail.citizenOutboundEditorDisplayName
  const cancelledOutboundDisplay = resolveCitizenCancelOutboundDisplay(
    { citizenOutboundMessage: outboundMessage },
    cancelledWithoutTaskNote,
  )
  const cancelledOutboundField = citizenOutboundOrPending(
    cancelledOutboundDisplay,
    t('jobs.statusLabel.pendingApproval', 'Onay Bekleyen'),
  )
  const cancelledEditorField = buildCitizenOutboundEditorField(
    outboundEditorName,
    t,
    true,
    cancelledOutboundField.pending,
    citizenOutboundRelayerDisplayName ?? detail.citizenOutboundRelayerDisplayName,
  )
  const trailingInfoRows = [
    ...(infoExtraTrailingRows ?? []),
    ...(showCancelledWithoutTaskNotes || showCancelledWithTaskNotes
      ? [
          ...(detail.cancelReason?.trim()
            ? [{
                label: <span className="text-red-600">{t('tasks.detail.cancelNote', 'İptal Notu')}</span>,
                value: (
                  <span className="citizen-terminal-note-value citizen-terminal-note-value--end text-red-600">
                    {cancelledWithoutTaskNote}
                  </span>
                ),
              }]
            : []),
          ...(!returnedRequestDetail && isCitizenRequestJob(detail) && (showCancelledWithoutTaskNotes || showCancelledWithTaskNotes)
            ? [{
                label: cancelledOutboundField.pending
                  ? t('citizenDirectory.citizenOutboundMessage', 'Vatandaşa Giden Mesaj')
                  : <span className="text-red-600">{t('citizenDirectory.citizenOutboundMessage', 'Vatandaşa Giden Mesaj')}</span>,
                value: (
                  <span className={cancelledOutboundField.pending
                    ? `${CITIZEN_OUTBOUND_PENDING_VALUE_CLASS} citizen-terminal-note-value--end`
                    : 'citizen-terminal-note-value citizen-terminal-note-value--end text-red-600'}>
                    {cancelledOutboundField.value}
                  </span>
                ),
              }]
            : []),
          ...(!returnedRequestDetail && cancelledEditorField
            ? [{
                label: cancelledEditorField.label,
                value: <span className="text-slate-900">{cancelledEditorField.value}</span>,
              }]
            : []),
        ]
      : []),
  ]
  const requestNumberText = isCitizenRequestJob(detail)
    ? formatCitizenRequestNumber(
        citizenSourceMessage?.citizenRequestNumber != null
          ? citizenSourceMessage
          : {
              citizenRequestNumber: detail.citizenRequestNumber,
              citizenRequestNumberYear: detail.citizenRequestNumberYear,
              createdAtUtc: detail.createdAtUtc,
            },
        locale,
      )
    : formatJobDisplayNumberText(detail, locale)
  const lockOperatorCore = operatorSocialEdit && isEditing
  const allowTitleDescriptionEdit = !operatorSocialEdit || returnedRequestDetail || canEditSocialTitleDescription
  const dueDateContent = lockOperatorCore ? (
    <div className="flex flex-wrap items-center gap-2">
      <TimelineDateTimeValue utc={detail.dueDateUtc} locale={locale} />
    </div>
  ) : isEditing && editDraft && onEditDraftChange ? (
    <div className="my-request-detail-edit-due-date">
      <DateTimePicker
        value={editDraft.dueDateUtc}
        onChange={value => onEditDraftChange({ dueDateUtc: clampDueDatePickerValue(value, 2, weekendDueMin) })}
        placeholder={t('jobs.form.dueDate', 'Son Tarih')}
        forceUp
        minDateTime={earliestDueDatePickerValue(2, editDraft.dueDateUtc, weekendDueMin)}
      />
    </div>
  ) : detailDueDateEdit?.jobId === detail.jobId ? (
    <div className="mt-1 flex flex-col gap-1.5">
      <DateTimePicker
        value={detailDueDateEdit.value}
        onChange={onDueDateChange}
        placeholder={t('jobs.form.dueDate', 'Bitiş Tarihi')}
        className={detailDueDateEdit.mode === 'picking' ? 'h-0 overflow-visible [&>button:first-of-type]:sr-only [&>button:nth-of-type(2)]:hidden' : 'hidden'}
        forceUp
        autoOpen
        minDateTime={earliestDueDatePickerValue(2, detailDueDateEdit.value ?? detail.dueDateUtc, weekendDueMin)}
        onClose={detailDueDateEdit.mode === 'picking' ? onCloseDueDateEdit : undefined}
      />
      {detailDueDateEdit.mode === 'confirm' && (
        <div className="flex max-w-[18rem] flex-col gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2">
          <span className="text-xs font-bold text-slate-900">
            {detailDueDateEdit.value
              ? formatDateTime(new Date(detailDueDateEdit.value).toISOString(), locale)
              : t('common.none')}
          </span>
          <div className="inline-actions justify-start gap-1.5">
            <Button type="button" size="sm" variant="success" disabled={detailDueDateEdit.saving} onClick={onDueDateSave}>
              {detailDueDateEdit.saving ? t('common.loading') : t('common.save', 'Kaydet')}
            </Button>
            <Button type="button" size="sm" variant="secondary" disabled={detailDueDateEdit.saving} onClick={onCloseDueDateEdit}>
              {t('common.cancel', 'Vazgeç')}
            </Button>
          </div>
        </div>
      )}
    </div>
  ) : isExtraTimeReviewOpen && jobExtraTimeReview && onExtraTimeDecision ? (
    // Ek süre talebini gör → Onayla/Reddet/Vazgeç (Görevler ve Birime Gelen detayıyla aynı akış, card #1404).
    <div className="mt-1 flex max-w-[20rem] flex-col gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2">
      <span className="text-xs font-semibold text-slate-900">
        {jobExtraTimeReview.loading
          ? t('common.loading')
          : jobExtraTimeReview.proposedDueDateUtc
            ? `${t('tasks.actions.extraTimeRequest', 'Ek süre iste')}: ${formatDateTime(jobExtraTimeReview.proposedDueDateUtc, locale)}`
            : t('tasks.actions.extraTimePendingMarker', '(Ek süre talebi)')}
      </span>
      <div className="inline-actions justify-start gap-1.5">
        <Button type="button" size="sm" variant="success" disabled={jobExtraTimeReview.saving || jobExtraTimeReview.loading} onClick={() => onExtraTimeDecision('approve')}>
          {jobExtraTimeReview.saving ? t('common.loading') : t('common.approve', 'Onayla')}
        </Button>
        <Button type="button" size="sm" variant="destructive" disabled={jobExtraTimeReview.saving || jobExtraTimeReview.loading} onClick={() => onExtraTimeDecision('reject')}>
          {t('common.reject', 'Reddet')}
        </Button>
        <Button type="button" size="sm" variant="secondary" disabled={jobExtraTimeReview.saving} onClick={() => onCancelExtraTimeReview?.()}>
          {t('common.cancel', 'Vazgeç')}
        </Button>
      </div>
    </div>
  ) : (
    <div className="flex flex-wrap items-center gap-2">
      <TimelineDateTimeValue utc={detail.dueDateUtc} locale={locale} />
      {canChangeDueDate && (
        <button
          type="button"
          className="text-xs font-bold text-emerald-600 underline underline-offset-2 hover:text-emerald-700"
          onClick={onOpenDueDateEdit}
        >
          {t('common.change', 'Değiştir')}
        </button>
      )}
      {canReviewExtraTime && (
        <button
          type="button"
          className="text-xs font-bold text-amber-600 underline underline-offset-2 hover:text-amber-700"
          onClick={() => onOpenExtraTimeReview?.()}
        >
          {t('tasks.actions.viewExtraTimeRequest', 'Ek süre talebini gör')}
        </button>
      )}
    </div>
  )

  // Yönetici Notu ile aynı kutucuk görünümü için 3 sütun bağımsız kartlara ayrılır; varsayılanda
  // tek çerçeve içinde iç bölücülerle gösterilir (card #1475).
  const gridContainerClass = boxedColumns
    ? hideMiddleColumn
      ? 'my-request-detail-main__grid grid gap-4 lg:grid-cols-2'
      : 'my-request-detail-main__grid grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1.15fr)_minmax(0,1fr)]'
    : hideMiddleColumn
      ? 'my-request-detail-main__grid overflow-hidden rounded-xl border border-slate-200 bg-white lg:grid lg:grid-cols-2'
      : 'my-request-detail-main__grid overflow-hidden rounded-xl border border-slate-200 bg-white lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1.15fr)_minmax(0,1fr)]'
  const boxedColumnClass = 'min-w-0 rounded-xl border border-slate-200 bg-white p-4'
  const firstColumnClass = boxedColumns ? boxedColumnClass : 'min-w-0 border-b border-slate-200 p-4 lg:border-b-0 lg:border-r'
  const secondColumnClass = boxedColumns ? boxedColumnClass : 'min-w-0 border-b border-slate-200 p-4 lg:border-b-0 lg:border-r'
  const thirdColumnClass = boxedColumns ? boxedColumnClass : 'min-w-0 p-4'

  return (
    <section className={`my-request-detail-main form-card page-stack mb-5${isEditing ? ' my-request-detail-main--editing' : ''}`}>
      <MyRequestSectionHeading icon={ClipboardList} tone="primary">
        {sectionTitle ?? t('jobs.detail.requestInfo', 'Talep Detayları')}
      </MyRequestSectionHeading>
      <div className={gridContainerClass}>
        <div className={firstColumnClass}>
          {!hideTitleText ? (
            <MyRequestSectionHeading icon={FileText} className="my-request-title-heading">
              <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1">
                <span className="min-w-0 overflow-hidden">
                  {isEditing && editDraft && onEditDraftChange && allowTitleDescriptionEdit ? (
                    <textarea
                      className="field-textarea my-request-title-heading-edit__textarea font-semibold"
                      value={editDraft.title}
                      maxLength={50}
                      rows={Math.min(3, Math.max(1, Math.ceil((editDraft.title.length || 1) / 28)))}
                      onChange={e => onEditDraftChange({ title: e.target.value })}
                      required
                    />
                  ) : (
                    normalizeTitleCaseField(detail.title)
                  )}
                </span>
                <span className="ml-auto flex shrink-0 max-w-full flex-col items-end justify-center gap-1 text-right">
                  <span className="max-w-full break-words text-xs font-semibold leading-tight text-slate-500">{requestNumberText}</span>
                  <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-bold leading-tight text-orange-600">{requestTypeText}</span>
                </span>
              </span>
            </MyRequestSectionHeading>
          ) : null}
          {leftColumnBelowHeading ?? (
            isEditing && editDraft && onEditDraftChange && allowTitleDescriptionEdit ? (
              <RichTextEditor
                value={editDraft.description}
                onChange={value => onEditDraftChange({ description: value })}
                minHeight="min-h-40"
              />
            ) : (
              <RichTextContent
                value={detail.description}
                emptyText={t('common.none')}
                className="rich-text-content mt-1.5 text-sm leading-5 text-slate-900"
              />
              )
          )}
        </div>
        {!hideMiddleColumn ? <div className={secondColumnClass}>
          {middleColumnOverride ?? (
            <>
              <MyRequestSectionHeading icon={Info} className="job-detail-card-title--spread">
                <span className="my-request-detail-info-heading flex min-w-0 flex-1 items-center justify-between gap-2">
                  <span>{t('jobs.detail.requestInfoFields', 'Talep Bilgileri')}</span>
                  <span className="my-request-detail-info-heading__meta ml-auto flex shrink-0 items-center gap-3">
                    {isCitizenRequestJob(detail) ? (
                      <span
                        className="inline-flex items-center gap-0.5 text-[0.74rem] font-semibold"
                        style={{ color: getChannelLabelColor(detail.sourceType === 'EDevlet' ? 'EDevlet' : (citizenSourceMessage?.channel ?? 'WhatsApp')) }}
                      >
                        <ChannelIcon channel={detail.sourceType === 'EDevlet' ? 'EDevlet' : (citizenSourceMessage?.channel ?? 'WhatsApp')} className="size-3.5 shrink-0" />
                        {getSocialChannelLabel(t, detail.sourceType === 'EDevlet' ? 'EDevlet' : (citizenSourceMessage?.channel ?? 'WhatsApp'))}
                      </span>
                    ) : null}
                    {priorityInInfoHeader ? (
                      <span className="my-request-detail-priority-header flex flex-col items-end text-right leading-tight">
                        <span className="text-xs font-bold text-slate-500">{t('jobs.columns.priority', 'Öncelik')}</span>
                        {isEditing && editDraft && onEditDraftChange ? (
                          <SingleSelectDropdown
                            className="my-request-detail-priority-header__control mt-0.5 w-[7.5rem]"
                            triggerClassName="!min-h-7 !px-2 !py-1 text-[11px] font-semibold"
                            menuScrollClassName="dropdown-menu-scroll--compact my-request-edit-priority-menu"
                            options={priorityOptions}
                            value={editDraft.priority}
                            onChange={priority => onEditDraftChange({ priority })}
                            placeholder={t('jobs.form.priority', 'Öncelik')}
                          />
                        ) : (
                          <span className={`text-[11px] font-semibold ${getPriorityColorClass(detail.priority)} ${detail.priority === 'High' || detail.priority === 'VeryHigh' || detail.priority === 'Critical' ? 'font-extrabold' : ''}`}>
                            {getPriorityLabel(t, detail.priority)}
                          </span>
                        )}
                      </span>
                    ) : null}
                  </span>
                </span>
              </MyRequestSectionHeading>
              <MyRequestInfoFieldsList
                fields={visibleFields}
                detail={detail}
                t={t}
                isEditing={isEditing}
                editDraft={editDraft}
                onEditDraftChange={onEditDraftChange}
                priorityOptions={priorityOptions}
                separatePriorityProjectRows={separatePriorityProjectRows}
                hidePriorityRow={priorityInInfoHeader}
                // Vatandaş talebinde Proje mi anlamsız — UI + yazdır (#r465/#r466).
                hideProjectRow={hideProjectRow || isCitizenRequestJob(detail) || !shouldShowJobProjectField(detail)}
                canEditCitizenContact={!operatorSocialEdit && citizenSourceMessage?.channel === 'Phone'}
                extraTrailingRows={trailingInfoRows}
                operatorSocialEdit={operatorSocialEdit}
              />
            </>
          )}
        </div> : null}
        <div className={thirdColumnClass}>
          <JobProcessTimeline
            steps={steps}
            locale={locale}
            recoveredFromCancellation={isJobRecoveredFromCancellation(detail)}
            statusContent={(
              <span className={`${typeof (statusLabel ?? statusContent) === 'string' && isOverdueProcessStatus(t, String(statusLabel ?? statusContent)) ? 'inline-flex' : 'inline'} ${detailStatusClass}`}>
                {statusLabel ?? statusContent}
              </span>
            )}
            statusActorName={
              shouldShowJobStatusActorName(detail)
              || (isCancelledCitizenRequestWithoutTasks(detail) && detail.statusActorDisplayName?.trim())
                ? detail.statusActorDisplayName
                : null
            }
            inProgressAssigneeName={formatJobAssigneeNames(detail)}
            statusNoteContent={statusNoteContent}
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
        </div>
      </div>
    </section>
  )
}
