import { useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { JobDueDateChange } from '../../../types/platform'
import { formatDateTime } from './format'
import { Button } from '../../ui/button'
import { cn } from '../../../lib/cn'
import { useEscapeKey } from '../../../hooks/useEscapeKey'

interface DueDateEditorsHintProps {
  changes: JobDueDateChange[]
  locale: string
}

export function DueDateEditorsHint({ changes, locale }: DueDateEditorsHintProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  useEscapeKey(() => setOpen(false), open, 'high')
  if (!changes.length) return null

  const latest = changes[0]
  const latestName = latest.actorDisplayName?.trim()
  if (!latestName && changes.length === 1) return null

  const editorsLabel = changes.length === 1 && latestName
    ? latestName
    : t('jobs.dueDate.editorsButton', 'Düzenleyenler')

  return (
    <>
      <span className="font-semibold text-[#f97316]">
        {' '}(
        <button
          type="button"
          className={cn(
            'border-0 bg-transparent p-0 text-xs font-bold text-inherit',
            'cursor-pointer transition-colors hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]/30',
          )}
          onClick={() => setOpen(true)}
        >
          {editorsLabel}
        </button>
        )
      </span>
      {open ? createPortal(
        <div
          className="fixed inset-0 z-[220] flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          data-escape-overlay="high"
          onClick={() => setOpen(false)}
        >
          <section
            className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl"
            onClick={event => event.stopPropagation()}
          >
            <h3 className="mb-3 border-b border-slate-200 pb-3 text-base font-extrabold text-slate-950">
              {t('jobs.dueDate.editorsTitle', 'Son tarihi düzenleyenler')}
            </h3>
            <ul className="space-y-2 text-sm">
              {changes.map((row, index) => (
                <li key={`${row.changedAtUtc}-${index}`} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2 last:border-0">
                  <span className="font-semibold text-[#f97316]">{row.actorDisplayName?.trim() || t('common.unknown', 'Bilinmiyor')}</span>
                  <span className="flex shrink-0 items-center gap-1.5 tabular-nums text-[0.8rem]">
                    <span className="text-slate-600">{formatDateTime(row.changedAtUtc, locale)}</span>
                    {row.dueDateUtc ? (
                      <>
                        <ArrowRight className="size-3.5 text-emerald-600" aria-hidden="true" />
                        <span className="font-semibold text-emerald-600">{formatDateTime(row.dueDateUtc, locale)}</span>
                      </>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-end">
              <Button type="button" size="sm" variant="secondary" onClick={() => setOpen(false)}>
                {t('common.close', 'Kapat')}
              </Button>
            </div>
          </section>
        </div>,
        document.body,
      ) : null}
    </>
  )
}
