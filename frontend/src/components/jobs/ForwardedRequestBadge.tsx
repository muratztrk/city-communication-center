import { useState, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import { api } from '../../api/client'
import { StackedFieldValue } from './my-request-detail/StackedFieldValue'
import { getLocale } from '../../utils/localization'
import { emitPageToast } from '../ui/pageToast'

function formatForwardStamp(value: string | null | undefined, locale: string) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function ForwardedRequestBadge({ jobId }: { jobId: string }) {
  const { t, i18n } = useTranslation()
  const locale = getLocale(i18n.language)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [department, setDepartment] = useState<string | null>(null)
  const [person, setPerson] = useState<string | null>(null)
  const [at, setAt] = useState<string | null>(null)

  const openPopup = async (event: MouseEvent) => {
    event.stopPropagation()
    setOpen(true)
    setLoading(true)
    try {
      const detail = await api.getJobById(jobId)
      setDepartment(detail.forwardedFromDepartmentName?.trim() || null)
      setPerson(detail.forwardedByDisplayName?.trim() || null)
      setAt(detail.forwardedAtUtc ?? null)
    } catch (error) {
      setOpen(false)
      emitPageToast(error instanceof Error ? error.message : t('common.error'), 'error')
    } finally {
      setLoading(false)
    }
  }

  const stamp = [person, formatForwardStamp(at, locale)].filter(Boolean).join(' ')

  return (
    <>
      <button
        type="button"
        className="table-number-cell__forward-badge cursor-pointer border-0 bg-transparent p-0 font-sans font-bold text-teal-800"
        onClick={event => { void openPopup(event) }}
      >
        ({t('jobs.forward.badge', 'Yönlendirilen Talep')})
      </button>
      {open ? createPortal(
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-slate-950/45 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-[var(--radius-2xl)] bg-white px-6 py-5 shadow-2xl"
            onClick={event => event.stopPropagation()}
          >
            <button
              type="button"
              className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-600"
              aria-label={t('common.close', 'Kapat')}
              onClick={() => setOpen(false)}
            >
              <X className="size-4" />
            </button>
            <h2 className="mb-3 border-b border-slate-200 pb-2 pr-8 text-base font-bold text-slate-950">
              {t('jobs.forward.interDepartmentRouter', 'Birimler Arası Talebi Yönlendiren')}
            </h2>
            {loading ? (
              <div className="loading">{t('common.loading')}</div>
            ) : (
              <StackedFieldValue top={department || '—'} bottom={stamp || '—'} />
            )}
          </div>
        </div>,
        document.body,
      ) : null}
    </>
  )
}
