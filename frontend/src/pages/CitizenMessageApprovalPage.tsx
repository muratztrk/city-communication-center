import { CalendarClock, Check, FileText, PenLine, Search, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'
import { invalidateCitizenMessageApprovals, invalidateJobs } from '../api/cacheInvalidation'
import { Button } from '../components/ui/button'
import { ConfirmDialog, type ConfirmDialogState } from '../components/ui/confirm-dialog'
import { ChannelIcon } from '../components/ui/channel-icon'
import { ModalBackdrop } from '../components/ui/modal-backdrop'
import { ScopeChipAddressSearch } from '../components/ui/scope-chip-address-search'
import { ScopeChipDateRange } from '../components/ui/scope-chip-date-range'
import { DateCell } from '../components/ui/date-cell'
import { ClearPieFilterLink } from '../components/ui/ClearPieFilterLink'
import { FilterableTh } from '../components/ui/FilterableTh'
import { StatusPill } from '../components/ui/status-pill'
import { GridStatusLabel } from '../components/ui/GridStatusLabel'
import { TablePagination } from '../components/ui/table-pagination'
import { TableEmptyStateRows } from '../components/ui/table-empty-state-rows'
import { Toast } from '../components/ui/toast'
import { TruncatedText } from '../components/ui/TruncatedText'
import { useColumnFilters } from '../hooks/useColumnFilters'
import { useServerPagedGrid } from '../hooks/useServerPagedGrid'
import { useNewRecordIdsSound } from '../hooks/useNewRecordIdsSound'
import { useSortable } from '../hooks/useSortable'
import type { CitizenMessageApprovalRow } from '../types/platform'
import { matchesAddressSearch } from '../utils/bannerSearch'
import { getCitizenRequestStatusLabel, formatCitizenRequestNumber, formatCitizenPhoneDisplay, isCitizenProcessingReceivedOverdue } from '../utils/citizenRequests'
import { getJobStatusTone, getStatusPillClass, getLocale } from '../utils/localization'
import { toTitleCaseTr } from '../utils/textNormalization'
import { JobsPage } from './JobsPage'

type ApprovalScope = 'toSend' | 'sent' | 'all'
type ApprovalChannelMode = 'whatsapp' | 'phone' | 'edevlet'

const SCOPE_FILTERS: Array<{ value: ApprovalScope; labelKey: string; fallback: string; chipClass: string; apiScope: 'to-send' | 'sent' | 'all' }> = [
  { value: 'toSend', labelKey: 'citizenMessageApproval.scope.toSend', fallback: 'Mesaj Onayı Bekleyen', chipClass: 'scope-chip--pending', apiScope: 'to-send' },
  { value: 'sent', labelKey: 'citizenMessageApproval.scope.sent', fallback: 'Mesaj Gönderimi Onaylanan', chipClass: 'scope-chip--completed', apiScope: 'sent' },
  { value: 'all', labelKey: 'citizenMessageApproval.scope.all', fallback: 'Tümü', chipClass: 'scope-chip--all', apiScope: 'all' },
]

const NOTE_MAX_LENGTH = 400

function formatDateTime(value: string | null | undefined, locale: string): string {
  if (!value) return ''
  return new Date(value).toLocaleString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatDateTimeInline(value: string | null | undefined, locale: string): { date: string; time: string } | null {
  if (!value) return null
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return null
  return {
    date: parsed.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }),
    time: parsed.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
  }
}

export function CitizenMessageApprovalPage() {
  return <TerminalCitizenMessageApprovalPage mode="whatsapp" />
}

/** Çağrı (Phone) VT'leri için Sms Gönderim Onayı (#2112). */
export function SmsDeliveryApprovalPage() {
  return <TerminalCitizenMessageApprovalPage mode="phone" />
}

export function EDevletReplyApprovalPage() {
  return <TerminalCitizenMessageApprovalPage mode="edevlet" />
}

function TerminalCitizenMessageApprovalPage({ mode }: { mode: ApprovalChannelMode }) {
  const { t, i18n } = useTranslation()
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const locale = getLocale(i18n.language)
  const scopeParam = searchParams.get('view')
  const scope: ApprovalScope = scopeParam === 'sent' ? 'sent' : scopeParam === 'all' ? 'all' : 'toSend'
  const isSms = mode === 'phone'
  const isEdevlet = mode === 'edevlet'
  const i18nRoot = isEdevlet ? 'edevletReplyApproval' : isSms ? 'smsDeliveryApproval' : 'citizenMessageApproval'
  const scopeChipLabel = (filter: (typeof SCOPE_FILTERS)[number]) => {
    if (!isEdevlet) return t(filter.labelKey, filter.fallback)
    if (filter.value === 'toSend') return t('edevletReplyApproval.scope.toSend', 'Onay Bekleyen')
    if (filter.value === 'sent') return t('edevletReplyApproval.scope.sent', 'Onaylanan')
    return t(filter.labelKey, filter.fallback)
  }

  const [rows, setRows] = useState<CitizenMessageApprovalRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [detailJobId, setDetailJobId] = useState<string | null>(null)
  const [detailRefreshToken, setDetailRefreshToken] = useState(0)
  const [noteModal, setNoteModal] = useState<{ jobId: string; note: string; saving: boolean } | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo, setFilterTo] = useState('')
  const [searchText, setSearchText] = useState('')
  const [addressSearch, setAddressSearch] = useState('')

  const showToast = (message: string, type: 'success' | 'error' = 'success') => setToast({ message, type })

  const { sortKey, sortDir, toggleSort: toggleSortRaw, sortItems } = useSortable()
  const { filters, setFilter, clearFilters, matchesFilters, hasActiveFilters: hasActiveColumnFilters } = useColumnFilters()
  const { trustedNetwork, serverPaged, serverTotalCount, loadGrid } = useServerPagedGrid()

  const activeScopeFilter = SCOPE_FILTERS.find(filter => filter.value === scope) ?? SCOPE_FILTERS[0]
  const apiScope = activeScopeFilter.apiScope
  const showMessageApproverColumn = scope === 'sent' || scope === 'all'
  const tableColumnCount = 8

  const loadApprovals = useCallback(async () => {
    if (trustedNetwork === null) return
    setLoading(true)
    setError(null)
    try {
      setRows(await loadGrid(
        () => api.getCitizenMessageApprovals(apiScope, mode),
        grid => api.getCitizenMessageApprovalsGrid(apiScope, mode, grid),
        { page: currentPage, pageSize, search: searchText, filters, sortKey, sortDir, from: filterFrom, to: filterTo, addressSearch },
      ))
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setLoading(false)
    }
  }, [apiScope, mode, t, trustedNetwork, loadGrid, currentPage, pageSize, searchText, filters, sortKey, sortDir, filterFrom, filterTo, addressSearch])

  const reloadApprovalsQuiet = useCallback(async () => {
    try {
      setRows(await loadGrid(
        () => api.getCitizenMessageApprovals(apiScope, mode),
        grid => api.getCitizenMessageApprovalsGrid(apiScope, mode, grid),
        { page: currentPage, pageSize, search: searchText, filters, sortKey, sortDir, from: filterFrom, to: filterTo, addressSearch },
      ))
    } catch {
      // Arka plan yenilemesi sessizce geçilir.
    }
  }, [apiScope, mode, trustedNetwork, loadGrid, currentPage, pageSize, searchText, filters, sortKey, sortDir, filterFrom, filterTo, addressSearch])

  const approvalJobIds = useMemo(() => rows.map(row => row.jobId), [rows])
  useNewRecordIdsSound(approvalJobIds, !loading, { resetKeys: [scope, mode] })

  useEffect(() => {
    void loadApprovals()
  }, [loadApprovals])

  useEffect(() => {
    const intervalId = window.setInterval(() => { void reloadApprovalsQuiet() }, 30_000)
    return () => window.clearInterval(intervalId)
  }, [reloadApprovalsQuiet])

  const getColumnValue = useCallback((key: string, row: CitizenMessageApprovalRow): string => {
    if (key === 'requestNo') {
      return formatCitizenRequestNumber(
        { citizenRequestNumber: row.citizenRequestNumber, citizenRequestNumberYear: row.citizenRequestNumberYear, receivedAtUtc: row.requestDateUtc },
        locale,
      )
    }
    if (key === 'requestDateUtc') return formatDateTime(row.requestDateUtc, locale)
    if (key === 'messageApprovedAtUtc') return formatDateTime(row.messageApprovedAtUtc, locale)
    if (key === 'citizenPhone') return formatCitizenPhoneDisplay(row.citizenPhone)
    if (key === 'status') return getCitizenRequestStatusLabel(t, { status: row.status })
    if (key === 'messageApproverDisplayName') {
      const name = row.messageApproverDisplayName?.trim()
        || t('citizenMessageApproval.pendingApprover', 'Onay Bekleyen')
      const date = row.messageApprovedAtUtc ? formatDateTime(row.messageApprovedAtUtc, locale) : ''
      return date ? `${name} ${date}` : name
    }
    return String((row as unknown as Record<string, unknown>)[key] ?? '')
  }, [locale, t])

  const visibleRows = useMemo(() => {
    if (serverPaged) return rows
    let result = rows
    if (filterFrom || filterTo) {
      result = result.filter(row => {
        const date = row.requestDateUtc.slice(0, 10)
        if (filterFrom && date < filterFrom.slice(0, 10)) return false
        if (filterTo && date > filterTo.slice(0, 10)) return false
        return true
      })
    }
    if (searchText.trim()) {
      const query = searchText.toLocaleLowerCase('tr')
      const searchKeys = showMessageApproverColumn
        ? ['requestNo', 'requestDateUtc', 'citizenName', 'citizenPhone', 'title', 'messageApproverDisplayName', 'note', 'messageApprovedAtUtc'] as const
        : ['requestNo', 'requestDateUtc', 'citizenName', 'citizenPhone', 'title', 'status', 'note'] as const
      result = result.filter(row =>
        searchKeys.some(key => getColumnValue(key, row).toLocaleLowerCase('tr').includes(query)),
      )
    }
    if (addressSearch.trim()) {
      result = result.filter(row => matchesAddressSearch(addressSearch, row.neighborhood, row.street, row.streetNo))
    }
    return result
  }, [addressSearch, rows, filterFrom, filterTo, searchText, getColumnValue, showMessageApproverColumn, serverPaged])

  const columnFilteredRows = useMemo(
    () => serverPaged ? visibleRows : visibleRows.filter(row => matchesFilters(row, getColumnValue)),
    [visibleRows, matchesFilters, getColumnValue, serverPaged],
  )

  const sortedRows = useMemo(() => {
    if (sortKey) return sortItems(columnFilteredRows)
    if (isSms && showMessageApproverColumn) {
      return [...columnFilteredRows].sort((left, right) => {
        const leftTime = left.messageApprovedAtUtc ? new Date(left.messageApprovedAtUtc).getTime() : 0
        const rightTime = right.messageApprovedAtUtc ? new Date(right.messageApprovedAtUtc).getTime() : 0
        return rightTime - leftTime
      })
    }
    return columnFilteredRows
  }, [columnFilteredRows, isSms, showMessageApproverColumn, sortItems, sortKey])

  const paginatedRows = useMemo(
    () => serverPaged ? sortedRows : sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [sortedRows, currentPage, pageSize, serverPaged],
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [scope, pageSize, filterFrom, filterTo, searchText, filters, sortedRows.length])

  useEffect(() => {
    queueMicrotask(() => {
      setCurrentPage(1)
      clearFilters()
    })
  }, [scope, clearFilters])

  const toggleSort = (key: string) => {
    toggleSortRaw(key)
    setCurrentPage(1)
  }

  const setScope = (nextScope: ApprovalScope) => {
    setSearchParams(current => {
      const next = new URLSearchParams(current)
      if (nextScope === 'toSend') {
        next.delete('view')
      } else {
        next.set('view', nextScope)
      }
      return next
    }, { replace: true })
  }

  const emptyMessage = scope === 'toSend'
    ? t(`${i18nRoot}.emptyToSend`, isEdevlet ? 'Cevabı onaylanacak e-Devlet talebi bulunmamaktadır.' : isSms ? 'Sms ile bilgilendirilecek çağrı talebi bulunmamaktadır.' : 'Vatandaşa mesaj gönderilecek talep bulunmamaktadır.')
    : scope === 'sent'
      ? t(`${i18nRoot}.emptySent`, isSms ? 'Sms ile bilgilendirilecek çağrı talebi bulunmamaktadır.' : 'Vatandaşa mesaj gönderilecek talep bulunmamaktadır.')
      : t(`${i18nRoot}.emptyAll`, isSms ? 'Sms ile bilgilendirilecek çağrı talebi bulunmamaktadır.' : 'Vatandaşa mesaj gönderilecek talep bulunmamaktadır.')

  const openEditNote = (row: CitizenMessageApprovalRow) => {
    setNoteModal({ jobId: row.jobId, note: row.note ?? '', saving: false })
  }

  const handleSaveNote = async () => {
    if (!noteModal || !noteModal.note.trim()) return
    const savedNote = noteModal.note.trim()
    const jobId = noteModal.jobId
    setNoteModal(current => (current ? { ...current, saving: true } : current))
    try {
      await api.editCitizenMessageApprovalNote(jobId, savedNote)
      // Grid anında güncellensin; popup kapansın (card #2063).
      setRows(current => current.map(row => (row.jobId === jobId ? { ...row, note: savedNote } : row)))
      invalidateJobs(queryClient, jobId)
      invalidateCitizenMessageApprovals(queryClient)
      showToast(t('citizenMessageApproval.noteSaved', 'Not kaydedildi.'))
      setNoteModal(null)
      if (detailJobId === jobId) setDetailRefreshToken(token => token + 1)
      await loadApprovals()
    } catch (err) {
      showToast(err instanceof Error ? err.message : t('common.error'), 'error')
      setNoteModal(current => (current ? { ...current, saving: false } : current))
    }
  }

  const handleRelease = (row: CitizenMessageApprovalRow) => {
    if (!row.note?.trim()) {
      showToast(t('citizenMessageApproval.releaseNoteMissing', 'Göndermeden önce lütfen "Notu Düzenle" ile bir not girin.'), 'error')
      return
    }
    setConfirmDialog({
      title: t('citizenMessageApproval.releaseTitle', 'Mesajı Onayla'),
      titleDivider: true,
      wide: true,
      compactActions: true,
      compactActionsLarge: true,
      messageClassName: 'text-justify',
      message: isSms || isEdevlet
        ? t(
            'smsDeliveryApproval.releaseConfirm',
            'Mesajı onayladığınızda, vatandaşımıza iletilmek üzere talebin durumu ve notu gönderilecektir.',
          )
        : t(
            'citizenMessageApproval.releaseConfirm',
            'Mesajı onayladığınızda, kurumunuz operatörüne, vatandaşımıza iletilmek üzere talebin durumu ve notu gönderilecektir.',
          ),
      confirmLabel: t('citizenMessageApproval.actions.release', 'Mesajı Onayla'),
      cancelLabel: t('common.dismiss', 'Vazgeç'),
      variant: 'success',
      onConfirm: () => {
        void (async () => {
          try {
            await api.releaseCitizenMessageApproval(row.jobId)
            invalidateJobs(queryClient, row.jobId)
            invalidateCitizenMessageApprovals(queryClient)
            showToast(t('citizenMessageApproval.released', 'Mesaj gönderime hazırlandı.'))
            // Mesaj Gönderimi Onaylanan sekmesine geç (card #2058).
            setScope('sent')
            setDetailJobId(null)
          } catch (err) {
            showToast(err instanceof Error ? err.message : t('common.error'), 'error')
          }
        })()
      },
    })
  }

  return (
    <div className="page-stack desktop-page-shell">
      <header className="sticky-page-header">
        <div className="page-header-row">
          <div className="space-y-1">
            <div className="page-kicker">{scopeChipLabel(activeScopeFilter)}</div>
            <h1 className="page-title">{t(`${i18nRoot}.title`, isEdevlet ? 'e-Devlet Cevap Onayı' : isSms ? 'Sms Gönderim Onayı' : 'Vatandaşa Gönderilecek Mesaj Onayı')}</h1>
            <p className="page-subtitle">
              {t(
                `${i18nRoot}.subtitle`,
                isEdevlet
                  ? 'e-Devlet taleplerinin vatandaşa gidecek cevabını onaylayın.'
                  : isSms
                    ? 'Çağrı talebi ile gelen talepleri Sms aracılığıyla vatandaşları bilgilendirin.'
                    : 'Mesaj gönderimi onayladığında, kurumunuz operatörüne vatandaşımıza iletilmek üzere talebin durumu ve notu gönderilecektir.',
              )}
            </p>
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
                  onChange={event => setSearchText(event.target.value)}
                />
                {searchText ? (
                  <button type="button" onClick={() => setSearchText('')} className="scope-chip-search-clear shrink-0 font-extrabold transition-colors" aria-label={t('common.clear', 'Temizle')}>
                    <X className="size-3.5" strokeWidth={3} />
                  </button>
                ) : null}
              </div>
              <ScopeChipDateRange
                from={filterFrom}
                to={filterTo}
                onFromChange={setFilterFrom}
                onToChange={setFilterTo}
                fromPlaceholder={t('filters.startDate', 'Başlangıç tarihi')}
                toPlaceholder={t('filters.endDate', 'Bitiş tarihi')}
                forceDown
              />
            </div>
          </div>
        </div>
      </header>

      <nav className="scope-chips" aria-label={t(`${i18nRoot}.title`, isSms ? 'Sms Gönderim Onayı' : 'Vatandaşa Gönderilecek Mesaj Onayı')}>
        {SCOPE_FILTERS.map(filter => (
          <button
            key={filter.value}
            type="button"
            className={`scope-chip ${filter.chipClass}${filter.value === scope ? ' active' : ''}`}
            onClick={() => setScope(filter.value)}
          >
            {scopeChipLabel(filter)}
          </button>
        ))}
              <ClearPieFilterLink hasColumnFilters={hasActiveColumnFilters} onClearColumnFilters={clearFilters} />
      </nav>

      {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

      {loading ? (
        <div className="loading">{t('common.loading')}</div>
      ) : (
        <section className="section-card desktop-page-fill">
          <div className="table-wrap desktop-panel-scroll">
            <table className="data-table jobs-table data-table--zebra citizen-message-approval-table">
              <thead>
                <tr>
                  <th className="w-10 text-center">{t('common.rowNo', 'Sıra')}</th>
                  <FilterableTh filterKey="requestNo" filterValue={filters['requestNo'] ?? ''} onFilter={setFilter} sortKey="citizenRequestNumber" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>{t('citizenMessageApproval.columns.requestNo', 'Vatandaş Talep No')}</FilterableTh>
                  <FilterableTh filterKey="requestDateUtc" filterValue={filters['requestDateUtc'] ?? ''} onFilter={setFilter} sortKey="requestDateUtc" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>{t('citizenMessageApproval.columns.requestDate', 'Talep Tarihi')}</FilterableTh>
                  <FilterableTh className="citizen-message-approval-citizen-col" filterKey="citizenName" filterValue={filters['citizenName'] ?? ''} onFilter={setFilter} sortKey="citizenName" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>
                    <span className="inline-flex flex-col gap-1 leading-tight">
                      <span>{t('citizenMessageApproval.columns.citizenName', 'Vatandaş Adı')}</span>
                      <span className="text-[0.9em] font-bold leading-tight">{t('citizenMessageApproval.columns.citizenPhone', 'Telefon No')}</span>
                    </span>
                  </FilterableTh>
                  <FilterableTh filterKey="title" filterValue={filters['title'] ?? ''} onFilter={setFilter} sortKey="title" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>{t('citizenMessageApproval.columns.title', 'Başlık')}</FilterableTh>
                  {showMessageApproverColumn ? (
                    <FilterableTh filterKey="messageApproverDisplayName" filterValue={filters['messageApproverDisplayName'] ?? ''} onFilter={setFilter} sortKey="messageApprovedAtUtc" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>
                      <span className="inline-flex flex-col gap-1 leading-tight">
                        <span>{t('citizenMessageApproval.columns.messageApprovalActor', 'Mesaj Onayı Yapan')}</span>
                        <span className="text-[0.9em] font-bold leading-tight">
                          {isSms
                            ? t('smsDeliveryApproval.columns.smsApprovedAt', 'SMS Onay Tarihi')
                            : t('citizenMessageApproval.columns.approvalDateSub', 'Onay Tarihi')}
                        </span>
                      </span>
                    </FilterableTh>
                  ) : (
                    <FilterableTh filterKey="status" filterValue={filters['status'] ?? ''} onFilter={setFilter} sortKey="status" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>{t('citizenMessageApproval.columns.status', 'Durum')}</FilterableTh>
                  )}
                  <FilterableTh filterKey="note" filterValue={filters['note'] ?? ''} onFilter={setFilter} sortKey="note" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>{t('citizenMessageApproval.columns.note', 'Talep Durumu Notu')}</FilterableTh>
                  <th className="text-center">{t('citizenMessageApproval.columns.actions', 'İşlemler')}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRows.map((row, index) => (
                  <tr key={row.jobId}>
                    <td className="text-center text-xs font-bold text-slate-400 tabular-nums">{(currentPage - 1) * pageSize + index + 1}</td>
                    <td className="table-number-cell font-mono text-xs text-slate-500">
                      <div className="table-number-cell__value inline-flex flex-wrap items-center gap-1.5">
                        {row.channel ? <ChannelIcon channel={row.channel} className="size-3.5 shrink-0" /> : null}
                        {formatCitizenRequestNumber({ citizenRequestNumber: row.citizenRequestNumber, citizenRequestNumberYear: row.citizenRequestNumberYear, receivedAtUtc: row.requestDateUtc }, locale)}
                      </div>
                    </td>
                    <td><DateCell value={row.requestDateUtc} locale={locale} /></td>
                    <td className="citizen-message-approval-citizen-cell">
                      <div className="font-semibold">{row.channel === 'EDevlet' ? (toTitleCaseTr(row.citizenName ?? '') || '—') : (row.citizenName ?? '—')}</div>
                      {/* Telefon no silik kalıyordu (#6a6e05c3) — kontrastı artırıldı. */}
                      <div className="citizen-message-approval-phone-value font-medium text-slate-600">{formatCitizenPhoneDisplay(row.citizenPhone)}</div>
                    </td>
                    <td className="citizen-message-approval-title-cell text-center">
                      <TruncatedText text={row.title} className="cell-title" />
                    </td>
                    <td>
                      {showMessageApproverColumn ? (
                        row.messageApproverDisplayName?.trim() && row.messageApprovedAtUtc
                          ? (() => {
                            const isTerminalCancelled = row.status === 'Cancelled' || row.status === 'Rejected'
                            const actorStatusTone = getJobStatusTone({
                              status: isTerminalCancelled ? row.status : 'Completed',
                              dueDateUtc: null,
                            })
                            return (
                            <StatusPill className={`${getStatusPillClass(actorStatusTone)} citizen-message-approval-actor-pill`}>
                              <GridStatusLabel
                                t={t}
                                label={row.messageApproverDisplayName.trim()}
                                labelClassName="citizen-message-approval-actor-name"
                                footer={(
                                  <span className={`inline-flex items-baseline gap-1 whitespace-nowrap text-[0.68rem] font-bold ${isTerminalCancelled ? 'text-red-700' : 'text-emerald-700'}`}>
                                    {(() => {
                                      const parts = formatDateTimeInline(row.messageApprovedAtUtc, locale)
                                      return parts ? <><span>{parts.date}</span><span>{parts.time}</span></> : formatDateTime(row.messageApprovedAtUtc, locale)
                                    })()}
                                  </span>
                                )}
                              />
                            </StatusPill>
                            )
                          })()
                          : (
                            <span className="inline-flex items-center gap-1 text-[0.875rem] font-semibold text-[#0ea5e9]">
                              <CalendarClock className="size-3.5 shrink-0" aria-hidden="true" />
                              {t('citizenMessageApproval.pendingApprover', 'Onay Bekleyen')}
                            </span>
                          )
                      ) : (() => {
                        const statusDate = row.status === 'Completed' ? row.completedAtUtc
                          : row.status === 'Cancelled' ? row.updatedAtUtc
                          : null
                        return (
                          <StatusPill className={getStatusPillClass(getJobStatusTone({ status: row.status, dueDateUtc: row.dueDateUtc }))}>
                            <GridStatusLabel
                              t={t}
                              label={getCitizenRequestStatusLabel(t, { status: row.status, dueDateUtc: row.dueDateUtc })}
                              overdueSubline={isCitizenProcessingReceivedOverdue({ status: row.status, dueDateUtc: row.dueDateUtc })}
                              footer={statusDate
                                ? (
                                  <span className={`inline-flex items-baseline gap-1 whitespace-nowrap text-[0.68rem] font-bold ${row.status === 'Completed' ? 'text-emerald-700' : 'text-red-700'}`}>
                                    {(() => {
                                      const parts = formatDateTimeInline(statusDate, locale)
                                      return parts ? <><span>{parts.date}</span><span>{parts.time}</span></> : formatDateTime(statusDate, locale)
                                    })()}
                                  </span>
                                )
                                : undefined}
                            />
                          </StatusPill>
                        )
                      })()}
                    </td>
                    <td className="citizen-message-approval-note-cell text-center">
                      {row.note
                        ? <TruncatedText text={row.note} className="cell-title" />
                        : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="actions-cell">
                      <div className="citizen-message-approval-actions flex justify-center gap-2">
                        <Button type="button" size="sm" variant="secondary" className="inline-flex items-center gap-1.5" onClick={() => setDetailJobId(row.jobId)}>
                          <FileText className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                          {t('citizenMessageApproval.actions.details', 'Detaylar')}
                        </Button>
                        {scope === 'toSend' ? (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              className="inline-flex items-center gap-1.5 bg-orange-500 text-white hover:bg-orange-600"
                              onClick={() => openEditNote(row)}
                            >
                              <PenLine className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                              {t('citizenMessageApproval.actions.editNote', 'Notu Düzenle')}
                            </Button>
                            {/* WA/Yönetici: release yokken onayla. Sms Onayı: yönetici release sonrası SMS gönder (#6a6ee0ee). */}
                            {(!row.releasedAtUtc || isSms || isEdevlet) ? (
                              <Button type="button" size="sm" variant="success" className="inline-flex items-center gap-1.5" onClick={() => handleRelease(row)}>
                                <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                                {isEdevlet
                                  ? t('edevletReplyApproval.actions.release', 'Cevabı Gönder')
                                  : isSms
                                    ? t('smsDeliveryApproval.actions.release', 'SMS Gönder')
                                    : t('citizenMessageApproval.actions.release', 'Mesajı Onayla')}
                              </Button>
                            ) : null}
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
                {sortedRows.length === 0 ? (
                  <TableEmptyStateRows columnCount={tableColumnCount} message={emptyMessage} />
                ) : null}
              </tbody>
            </table>
          </div>
          <TablePagination
            totalCount={serverPaged ? (serverTotalCount ?? 0) : sortedRows.length}
            pageSize={pageSize}
            currentPage={currentPage}
            onPageSizeChange={setPageSize}
            onPageChange={setCurrentPage}
          />
        </section>
      )}

      {noteModal ? createPortal(
        <ModalBackdrop>
          <div className="relative w-full max-w-md rounded-[var(--radius-2xl)] bg-white px-6 py-5 shadow-2xl">
            <button
              type="button"
              onClick={() => setNoteModal(null)}
              aria-label={t('common.close', 'Kapat')}
              className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <X className="size-4" />
            </button>
            <h2 className="mb-2 border-b border-slate-200 pb-1.5 text-base font-bold text-slate-950">{t('citizenMessageApproval.editNoteTitle', 'Notu Düzenle')}</h2>
            <p className="mb-2 text-sm text-slate-700">{t('citizenMessageApproval.editNoteMessage', 'Vatandaşa gönderilecek notu düzenleyiniz. Not ifadesi zorunludur.')}</p>
            <textarea
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:border-[color:var(--color-primary)] focus:outline-none"
              rows={4}
              maxLength={NOTE_MAX_LENGTH}
              placeholder={t('citizenMessageApproval.editNotePlaceholder', 'Tamamlama/İptal notu...')}
              value={noteModal.note}
              onChange={event => setNoteModal(current => (current ? { ...current, note: event.target.value } : current))}
            />
            <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
              <span>{!noteModal.note.trim() ? t('citizenMessageApproval.noteRequired', 'Not zorunludur.') : ''}</span>
              <span>{noteModal.note.length}/{NOTE_MAX_LENGTH}</span>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <Button type="button" size="sm" className="h-9 px-3.5 text-[0.8125rem]" variant="secondary" onClick={() => setNoteModal(null)}>
                {t('common.dismiss', 'Vazgeç')}
              </Button>
              <Button
                type="button"
                size="sm"
                className="h-9 px-3.5 text-[0.8125rem]"
                variant="success"
                disabled={noteModal.saving || !noteModal.note.trim()}
                onClick={() => void handleSaveNote()}
              >
                {t('common.save', 'Kaydet')}
              </Button>
            </div>
          </div>
        </ModalBackdrop>,
        document.body,
      ) : null}

      <ConfirmDialog state={confirmDialog} onClose={() => setConfirmDialog(null)} />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {detailJobId && (
        <JobsPage
          detailOnly
          notificationJobId={detailJobId}
          detailContextOverride="incoming"
          detailTitle={isEdevlet
            ? t('nav.edevletReplyApproval', 'e-Devlet Cevap Onayı')
            : isSms
              ? t('nav.smsDeliveryApproval', 'Sms Onayı')
              : undefined}
          preserveDetailTitleCase={isEdevlet}
          onNotificationDetailClose={() => setDetailJobId(null)}
          hideMessageApprovalPendingFields={scope === 'toSend' && !isSms}
          hideTaskAttachments={scope === 'toSend' && (isSms || isEdevlet)}
          showRequestInfoCitizenOutbound
          detailRefreshToken={detailRefreshToken}
          messageApprovalActions={scope === 'toSend'
            ? {
                onEditNote: () => {
                  const row = rows.find(item => item.jobId === detailJobId)
                  if (row) openEditNote(row)
                },
                onRelease: () => {
                  const row = rows.find(item => item.jobId === detailJobId)
                  if (row) handleRelease(row)
                },
                canRelease: isSms
                  || isEdevlet
                  || !(rows.find(item => item.jobId === detailJobId)?.releasedAtUtc),
              }
            : {}}
        />
      )}
    </div>
  )
}
