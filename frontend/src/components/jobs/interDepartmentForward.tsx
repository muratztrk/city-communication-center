import type { TFunction } from 'i18next'
import { ForwardStamp } from './ForwardStamp'
import type { JobDetail } from '../../types/platform'
import type { MyRequestDetailField } from './my-request-detail/myRequestDetailFields'

export type InterDepartmentForwardInfo = {
  department: string | null
  person: string | null
  at: string | null
  reason: string | null
}

/** Sebep önce denetim kaydından (operatöre iade hedef kaydı siler), yoksa hedef kaydın Notes alanından. */
export function getInterDepartmentForwardInfo(detail: Pick<JobDetail, 'forwardedFromDepartmentName' | 'forwardedByDisplayName' | 'forwardedAtUtc' | 'forwardReason' | 'departments'>): InterDepartmentForwardInfo | null {
  const department = detail.forwardedFromDepartmentName?.trim() || null
  if (!department) return null
  const reason = detail.forwardReason?.trim() || detail.departments
    ?.find(item => item.role === 'Target' && Boolean(item.notes?.trim()))
    ?.notes?.trim() || null
  return {
    department,
    person: detail.forwardedByDisplayName?.trim() || null,
    at: detail.forwardedAtUtc ?? null,
    reason,
  }
}

/** Detay Talep Bilgileri: Talep Yapılan Birim'in altına turuncu iki satır. */
export function buildInterDepartmentForwardFields(
  detail: JobDetail,
  t: TFunction,
  locale: string,
): MyRequestDetailField[] {
  const info = getInterDepartmentForwardInfo(detail)
  if (!info) return []
  return [
    {
      label: (
        <span className="flex flex-col text-orange-600">
          <span>{t('jobs.forward.interDepartmentPrefix', 'Birimler Arası')}</span>
          <span>{t('jobs.forward.routerSuffix', 'Talebi Yönlendiren')}</span>
        </span>
      ),
      value: (
        <div className="stacked-field-value text-orange-600">
          <span>{info.department}</span>
          <span className="stacked-field-value__secondary !text-orange-600">
            <ForwardStamp person={info.person} at={info.at} locale={locale} />
          </span>
        </div>
      ),
    },
    {
      label: <span className="text-orange-600">{t('jobs.forward.reasonTitle', 'Yönlendirme Sebebi')}</span>,
      value: <span className="whitespace-pre-wrap break-words text-orange-600">{info.reason || '—'}</span>,
    },
  ]
}
