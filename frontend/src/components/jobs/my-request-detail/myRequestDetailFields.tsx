import type { TFunction } from 'i18next'
import type { ReactNode } from 'react'
import { ChannelIcon } from '../../ui/channel-icon'
import type { JobDetail, SocialMessage } from '../../../types/platform'
import { formatJobDestinationsWithAssignees } from '../../../utils/jobDetails'
import { JobProjectValue } from '../../../utils/jobProjectDisplay'
import { shouldShowJobProjectField, isInternalProjectJob } from '../../../utils/jobProjectLabel'
import {
  formatCitizenPhoneDisplay,
  formatCitizenRequestNumber,
  isCitizenRequestJob,
  hasCitizenAddress,
} from '../../../utils/citizenRequests'
import { getPriorityLabel, getSocialChannelLabel } from '../../../utils/localization'
import { RequestNumberWithTypeLabel } from '../../../utils/requestDisplay'
import { StackedFieldValue, StackedFieldLabel } from './StackedFieldValue'
import { CitizenAddressPeekButton } from './CitizenAddressPeekButton'
import { displayMapsLink } from '../../../utils/coordinates'

export interface MyRequestDetailField {
  label: ReactNode
  value: ReactNode
  highlight?: boolean
  rowClass?: string
}

export function edevletExtraPhoneFields(detail: JobDetail, t: TFunction): MyRequestDetailField[] {
  if (detail.sourceType !== 'EDevlet') return []
  if ((detail.title ?? '').toLocaleLowerCase('tr').includes('bilgilendirilme')) return []
  const rows: MyRequestDetailField[] = []
  const add = (label: string, value?: string | null) => {
    const text = value?.trim()
    if (!text) return
    rows.push({
      label,
      value: formatCitizenPhoneDisplay(text),
      rowClass: 'job-detail-field-row--citizen-contact',
    })
  }
  add(t('jobs.detail.homePhone', 'Ev Telefonu'), detail.citizenHomePhone)
  add(t('jobs.detail.workPhone', 'İş Telefonu'), detail.citizenWorkPhone)
  add(t('jobs.detail.fax', 'Faks'), detail.citizenFax)
  return rows
}

function destinationFieldLabel(
  detail: JobDetail,
  t: TFunction,
  options?: { includeAssignee?: boolean; splitLayout?: boolean },
): ReactNode {
  if (isInternalProjectJob(detail)) {
    return t('jobs.detail.projectOwner', 'Proje Sahibi')
  }
  if (options?.splitLayout) {
    return t('jobs.detail.targetDepartment', 'Talep Yapılan Birim')
  }
  const includeAssignee = options?.includeAssignee !== false
  if (includeAssignee && detail.requestType !== 'ExternalUnit') {
    return (
      <StackedFieldLabel
        top={t('jobs.detail.targetDepartment', 'Talep Yapılan Birim')}
        bottom={t('jobs.detail.assignee', 'Görevi Yapan')}
      />
    )
  }
  return t('jobs.detail.targetDepartment', 'Talep Yapılan Birim')
}

export type BuildMyRequestDetailFieldsOptions = {
  returnedRequestDetail?: boolean
}

export function buildMyRequestDetailFields(
  detail: JobDetail,
  t: TFunction,
  locale: string,
  citizenSourceMessage: SocialMessage | null | undefined,
  requestNumberSuffix?: ReactNode,
  extraFields: MyRequestDetailField[] = [],
  // Görevlerim popup'ında (İlgili Talep Detayları), atanan kişi bilgisi zaten Görev Bilgileri
  // panelinde gösterildiği için tekrar edilmez (card #1446).
  includeAssignee = true,
  // Taleplerim'de hedef birim/görevi yapan ayrı alanlar olarak kalır. Konum/oluşturan bütün
  // tüketicilerde birim üstte, oluşturan altta gösterilir (cards #1460/#1592/#1593).
  useMyRequestsFieldLayout = false,
  // Operatör / CRM: Talep Etiketi satırı (card #1896).
  showCitizenRequestLabel = false,
  options: BuildMyRequestDetailFieldsOptions = {},
): MyRequestDetailField[] {
  const returnedRequestDetail = options.returnedRequestDetail === true
  // Sadece Taleplerim'de "Talep Yapılan Birim / Görevi Yapan" iki ayrı başlığa bölünür; "Görevi
  // Yapan" satırı yalnızca talebin görevi oluşup bir personele atanmışsa gösterilir (card #1460).
  const assigneeNames = [...new Set(
    (detail.tasks ?? []).map(task => task.assignedUserDisplayName).filter((name): name is string => Boolean(name)),
  )]
  const isExternal = detail.requestType === 'ExternalUnit'
  // Dış birimde yeşil çerçeve kaldırıldı — eski StackedFieldValue / düz metin (card #r455).
  const locationCreatorValue = (
    <StackedFieldValue top={detail.ownerDepartmentName} bottom={detail.createdByDisplayName} />
  )
  const destinationDeptText = formatJobDestinationsWithAssignees(detail, false, false)
  const destinationValue = includeAssignee && !useMyRequestsFieldLayout
    ? (
      <StackedFieldValue
        top={destinationDeptText}
        bottom={assigneeNames.length > 0 ? assigneeNames.join(', ') : undefined}
      />
    )
    : destinationDeptText
  const locationLabel = isCitizenRequestJob(detail)
    ? t('jobs.detail.requestRouter', 'Talebi Yönlendiren')
    : (
      <StackedFieldLabel
        top={t('jobs.detail.requestLocation', 'Talep Yeri')}
        bottom={t('tasks.columns.createdBy', 'Oluşturan')}
      />
    )

  if (isCitizenRequestJob(detail)) {
    const returnedTargetDepartment = detail.departments?.find(department => department.role === 'Target')
    const returnedRequestTagField: MyRequestDetailField = {
      label: t('social.label', 'Talep Etiketi'),
      value: citizenSourceMessage?.category?.trim() || '—',
    }
    const destinationFields: MyRequestDetailField[] = returnedRequestDetail
      ? (returnedTargetDepartment
        ? [{
            label: t('jobs.detail.targetDepartment', 'Talep Yapılan Birim'),
            value: returnedTargetDepartment.departmentName ?? '—',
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
          ])
      : (useMyRequestsFieldLayout
        ? [
            { label: destinationFieldLabel(detail, t, { splitLayout: true }), value: destinationValue },
            ...(!isExternal && assigneeNames.length > 0
              ? [{ label: t('jobs.detail.assignee', 'Görevi Yapan'), value: assigneeNames.join(', ') }]
              : []),
          ]
        : [{
            label: destinationFieldLabel(detail, t, { includeAssignee }),
            value: destinationValue,
          }])

    return [
      {
        label: t('jobs.detail.citizenRequestNo', 'Vatandaş Talep No'),
        value: (
          <span className="inline-flex flex-wrap items-center gap-2">
            <span>{formatCitizenRequestNumber(
              citizenSourceMessage?.citizenRequestNumber != null
                ? citizenSourceMessage
                : {
                    citizenRequestNumber: detail.citizenRequestNumber,
                    citizenRequestNumberYear: detail.citizenRequestNumberYear,
                    createdAtUtc: detail.createdAtUtc,
                  },
              locale,
            )}</span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-500">
              ({t('jobs.detail.citizenRequest', 'Vatandaş Talebi')}
              <ChannelIcon channel={detail.sourceType === 'EDevlet' ? 'EDevlet' : (citizenSourceMessage?.channel ?? 'WhatsApp')} className="size-3.5 shrink-0" />
              <span className="text-slate-900">{getSocialChannelLabel(t, detail.sourceType === 'EDevlet' ? 'EDevlet' : (citizenSourceMessage?.channel ?? 'WhatsApp'))}</span>)
            </span>
          </span>
        ),
      },
      {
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
      ...(hasCitizenAddress(detail)
        ? [{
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
          }]
        : []),
      { label: t('jobs.form.title', 'Talep Başlığı'), value: detail.title },
      {
        label: locationLabel,
        value: locationCreatorValue,
        rowClass: 'job-detail-field-row--location-creator',
      },
      ...(detail.forwardedFromDepartmentName?.trim()
        ? [{
            label: t('jobs.forward.interDepartmentRouter', 'Birimler Arası Talebi Yönlendiren'),
            value: (
              <StackedFieldValue
                top={detail.forwardedFromDepartmentName}
                bottom={[
                  detail.forwardedByDisplayName?.trim(),
                  detail.forwardedAtUtc
                    ? new Date(detail.forwardedAtUtc).toLocaleString(locale, {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '',
                ].filter(Boolean).join(' ') || '—'}
              />
            ),
          }]
        : []),
      ...(returnedRequestDetail && citizenSourceMessage?.category?.trim() ? [returnedRequestTagField] : []),
      ...destinationFields,
      ...(detail.plannedByDisplayName?.trim()
        ? [{ label: t('jobs.detail.plannedBy', 'Plana Alan'), value: detail.plannedByDisplayName.trim() }]
        : []),
      { label: t('jobs.columns.priority', 'Öncelik'), value: getPriorityLabel(t, detail.priority) },
      ...(showCitizenRequestLabel && !returnedRequestDetail
        ? [{ label: t('social.label', 'Talep Etiketi'), value: citizenSourceMessage?.category?.trim() || '—' }]
        : []),
      ...extraFields,
    ]
  }

  return [
    {
      label: t('jobs.columns.requestNo', 'Talep No'),
      value: (
        <span className="inline-flex flex-wrap items-center gap-2">
          <RequestNumberWithTypeLabel job={detail} t={t} locale={locale} />
          {requestNumberSuffix}
        </span>
      ),
    },
    { label: t('jobs.form.title', 'Talep Başlığı'), value: detail.title },
    {
      label: locationLabel,
      value: locationCreatorValue,
      rowClass: 'job-detail-field-row--location-creator',
    },
    ...(useMyRequestsFieldLayout
      ? [
          { label: destinationFieldLabel(detail, t, { splitLayout: true }), value: destinationValue },
          ...(!isExternal && assigneeNames.length > 0 && !shouldShowJobProjectField(detail)
            ? [{ label: t('jobs.detail.assignee', 'Görevi Yapan'), value: assigneeNames.join(', ') }]
            : []),
        ]
      : [{
          label: destinationFieldLabel(detail, t, { includeAssignee }),
          value: destinationValue,
        }]),
    ...(detail.plannedByDisplayName?.trim()
      ? [{ label: t('jobs.detail.plannedBy', 'Plana Alan'), value: detail.plannedByDisplayName.trim() }]
      : []),
    ...(shouldShowJobProjectField(detail)
      ? [{
          label: t('jobs.form.isProject', 'Proje mi'),
          value: <JobProjectValue job={detail} t={t} />,
          highlight: detail.isProject,
        }]
      : []),
    { label: t('jobs.columns.priority', 'Öncelik'), value: getPriorityLabel(t, detail.priority) },
    ...extraFields,
  ]
}
