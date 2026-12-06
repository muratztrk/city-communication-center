import { useState, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import { api } from '../../api/client'
import { getLocale } from '../../utils/localization'
import { emitPageToast } from '../ui/pageToast'
import { ForwardStamp } from './ForwardStamp'
import { getInterDepartmentForwardInfo, type InterDepartmentForwardInfo } from './interDepartmentForward'

export function ForwardedRequestBadge({ jobId }: { jobId: string }) {
  const { t, i18n } = useTranslation()
  const locale = getLocale(i18n.language)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [info, setInfo] = useState<InterDepartmentForwardInfo | null>(null)

  const openPopup = async (event: MouseEvent) => {
    event.stopPropagation()
    setOpen(true)
    setLoading(true)
    try {
      const detail = await api.getJobById(jobId)
      setInfo(getInterDepartmentForwardInfo(detail))
    } catch (error) {
      setOpen(false)
      emitPageToast(error instanceof Error ? error.message : t('common.error'), 'error')
    } finally {
      setLoading(false)
    }
  }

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
            className="relative w-full max-w-lg rounded-[var(--radius-2xl)] bg-white px-6 py-5 font-sans shadow-2xl"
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
              <div className="flex items-start justify-between gap-6">
                <div className="flex min-w-0 flex-col items-start gap-1 text-left">
                  <span className="text-sm font-semibold text-slate-900">{info?.department || '—'}</span>
                  <span className="text-[0.8125rem] font-semibold leading-snug text-slate-500">
                    <ForwardStamp person={info?.person ?? null} at={info?.at ?? null} locale={locale} />
                  </span>
                </div>
                <div className="min-w-0 max-w-[55%] whitespace-pre-wrap break-words text-right text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">{t('jobs.forward.popupReasonLabel', 'Yönlendirme Sebebi:')}</span>{' '}
                  <span className="text-orange-600">{info?.reason || '—'}</span>
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body,
      ) : null}
    </>
  )
}
