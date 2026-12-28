import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'
import { queryKeys } from '../api/queryKeys'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/button'
import { FilterableTh } from '../components/ui/FilterableTh'
import { TableEmptyStateRows } from '../components/ui/table-empty-state-rows'
import { TablePagination } from '../components/ui/table-pagination'
import { TruncatedText } from '../components/ui/TruncatedText'
import { SupportRequestDialog } from '../components/layout/SupportRequestDialog'
import { SupportRequestDetailModal } from '../components/support/SupportRequestDetailModal'
import { useColumnFilters } from '../hooks/useColumnFilters'
import { useServerPagedGrid } from '../hooks/useServerPagedGrid'
import { useSortable } from '../hooks/useSortable'
import { getLocale } from '../utils/localization'
import { muteNewRecordSoundWhileMounted } from '../utils/newRecordSoundSuppress'
import { DateCell } from '../components/ui/date-cell'
import { StatusPill } from '../components/ui/status-pill'
import { formatLumespecSupportTicketNo } from '../utils/lumespecSupportTicket'
import {
  isCentralSupportSolutionApproval,
  isCentralSupportStatusResolved,
  isCentralSupportStatusWaiting,
} from '../utils/centralSupportStatus'
import { resolveSupportRequestStatusLabel } from '../utils/supportRequestStatus'

type SupportScope = 'waiting' | 'resolved' | 'all'

const SCOPE_FILTERS: Array<{ value: SupportScope; labelKey: string; fallback: string; chipClass: string }> = [
  { value: 'waiting', labelKey: 'support.scopes.waiting', fallback: 'Çözüm Bekleyen', chipClass: 'scope-chip--in-progress' },
  { value: 'resolved', labelKey: 'support.scopes.resolved', fallback: 'Çözümlendi', chipClass: 'scope-chip--completed' },
  { value: 'all', labelKey: 'support.scopes.all', fallback: 'Tümü', chipClass: 'scope-chip--all' },
]

const BASE_COLUMN_COUNT = 7

export function LumespecSupportPage() {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const locale = getLocale(i18n.language)
  const userDisplayName = user?.displayName?.trim() || '—'

  const [scope, setScope] = useState<SupportScope>('waiting')
  const [createOpen, setCreateOpen] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [pageSize, setPageSize] = useState(25)
  const [currentPage, setCurrentPage] = useState(1)
  const { filters, setFilter, matchesFilters } = useColumnFilters()
  const { sortKey, sortDir, toggleSort, sortItems } = useSortable()
  const { trustedNetwork, serverPaged, serverTotalCount, loadGrid } = useServerPagedGrid()

  useEffect(() => muteNewRecordSoundWhileMounted(), [])

  const requestsQuery = useQuery({
    queryKey: [...queryKeys.supportRequests.mine(), trustedNetwork, currentPage, pageSize, scope, filters, sortKey, sortDir],
    enabled: trustedNetwork !== null,
    queryFn: () => loadGrid(
      () => api.getMySupportRequests(),
      grid => api.getMySupportRequestsGrid(grid),
      { page: currentPage, pageSize, filters, sortKey: sortKey ?? 'createdAtUtc', sortDir: sortKey ? sortDir : 'desc', view: scope },
    ),
    refetchInterval: 15000,
  })

  const detailItem = (requestsQuery.data ?? []).find(item => item.supportRequestId === detailId) ?? null

  const rows = useMemo(() => {
    const source = (requestsQuery.data ?? []).map(item => {
      const statusLabel = resolveSupportRequestStatusLabel(t, item.centralStatus, item.centralSyncError)
      return {
        ...item,
        ticketNoText: formatLumespecSupportTicketNo(item),
        requestDateText: new Date(item.createdAtUtc).toLocaleString(locale, {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        resolvedAtText: item.resolvedAtUtc
          ? new Date(item.resolvedAtUtc).toLocaleString(locale, {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
          : '-',
        descriptionText: item.message,
        statusLabel,
      }
    })

    const scoped = serverPaged ? source : source.filter(item => {
      if (scope === 'waiting') return isCentralSupportStatusWaiting(item.centralStatus)
      if (scope === 'resolved') return isCentralSupportStatusResolved(item.centralStatus)
      return true
    })

    const filtered = serverPaged ? scoped : scoped.filter(item => matchesFilters(item, (key, row) => {
      if (key === 'ticketNo') return row.ticketNoText
      if (key === 'requestDate') return row.requestDateText
      if (key === 'resolvedAt') return row.resolvedAtText
      if (key === 'subject') return row.subject
      if (key === 'description') return row.descriptionText
      if (key === 'status') return row.statusLabel
      return ''
    }))

    if (serverPaged) return filtered
    if (!sortKey) {
      return [...filtered].sort((a, b) => b.createdAtUtc.localeCompare(a.createdAtUtc))
    }
    return sortItems(filtered)
  }, [locale, matchesFilters, requestsQuery.data, scope, sortItems, sortKey, t, serverPaged])

  const showResolvedAt = scope === 'resolved' || scope === 'all'
  const columnCount = BASE_COLUMN_COUNT + (showResolvedAt ? 1 : 0)
  const totalCount = serverPaged ? (serverTotalCount ?? 0) : rows.length
  const safePage = Math.min(currentPage, Math.max(1, Math.ceil(totalCount / pageSize) || 1))
  const pagedRows = serverPaged ? rows : rows.slice((safePage - 1) * pageSize, safePage * pageSize)

  const activeScope = SCOPE_FILTERS.find(filter => filter.value === scope) ?? SCOPE_FILTERS[0]

  const handleFilter = (key: string, value: string) => {
    setFilter(key, value)
    setCurrentPage(1)
  }

  const handleSort = (key: string) => {
    toggleSort(key)
    setCurrentPage(1)
  }

  return (
    <div className="page-stack desktop-page-shell lumespec-support-page">
      <header className="sticky-page-header">
        <div className="page-header-row">
          <div className="space-y-1">
            <div className="page-kicker">{t(activeScope.labelKey, activeScope.fallback)}</div>
            <h1 className="page-title">{t('support.pageTitle', 'Lumespec Destek')}</h1>
            <p className="page-subtitle">
              {t('support.pageSubtitle', 'Merkezi destek taleplerinizi görüntüleyin ve yeni talep oluşturun.')}
            </p>
          </div>
        </div>
      </header>

      <nav className="scope-chips flex flex-wrap items-center gap-2" aria-label={t('support.scopeFilterLabel', 'Destek talebi filtreleri')}>
        {SCOPE_FILTERS.map(filter => (
          <button
            key={filter.value}
            type="button"
            className={`scope-chip ${filter.chipClass}${scope === filter.value ? ' active' : ''}`}
            onClick={() => {
              setScope(filter.value)
              setCurrentPage(1)
            }}
          >
            {t(filter.labelKey, filter.fallback)}
          </button>
        ))}
        <Button
          type="button"
          variant="primary"
          className="lumespec-support-create-btn ml-auto shrink-0"
          onClick={() => setCreateOpen(true)}
        >
          {t('support.createRequest', 'Destek Talebi Oluştur')}
        </Button>
      </nav>

      {requestsQuery.isError ? <div className="error">{t('common.error')}</div> : null}

      <section className="section-card desktop-page-fill">
        <div className="table-wrap desktop-panel-scroll">
          <table className="data-table jobs-table data-table--zebra lumespec-support-table">
            <thead>
              <tr>
                <th className="w-12 text-center">{t('common.rowNo', 'Sıra')}</th>
                <FilterableTh
                  filterKey="ticketNo"
                  filterValue={filters.ticketNo ?? ''}
                  onFilter={handleFilter}
                  sortKey="ticketNoText"
                  currentSortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                >
                  {t('support.columns.ticketNo', 'Destek No')}
                </FilterableTh>
                <FilterableTh
                  filterKey="requestDate"
                  filterValue={filters.requestDate ?? ''}
                  onFilter={handleFilter}
                  sortKey="requestDateText"
                  currentSortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                >
                  {t('support.columns.requestDate', 'Talep Tarihi')}
                </FilterableTh>
                <FilterableTh
                  filterKey="subject"
                  filterValue={filters.subject ?? ''}
                  onFilter={handleFilter}
                  sortKey="subject"
                  currentSortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                >
                  {t('support.columns.subject', 'Konu')}
                </FilterableTh>
                <FilterableTh
                  filterKey="description"
                  filterValue={filters.description ?? ''}
                  onFilter={handleFilter}
                  sortKey="descriptionText"
                  currentSortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                >
                  {t('support.columns.message', 'Açıklama')}
                </FilterableTh>
                <FilterableTh
                  filterKey="status"
                  filterValue={filters.status ?? ''}
                  onFilter={handleFilter}
                  sortKey="statusLabel"
                  currentSortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                >
                  {t('support.columns.status', 'Talep Durumu')}
                </FilterableTh>
                {showResolvedAt ? (
                  <FilterableTh
                    filterKey="resolvedAt"
                    filterValue={filters.resolvedAt ?? ''}
                    onFilter={handleFilter}
                    sortKey="resolvedAtText"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    {t('support.columns.resolvedAt', 'Çözümlenme Tarihi')}
                  </FilterableTh>
                ) : null}
                <th className="text-center">{t('common.actions', 'İşlemler')}</th>
              </tr>
            </thead>
            <tbody>
              {requestsQuery.isLoading ? (
                <TableEmptyStateRows columnCount={columnCount} message={t('common.loading', 'Yükleniyor...')} />
              ) : pagedRows.length === 0 ? (
                <TableEmptyStateRows columnCount={columnCount} message={t('support.empty', 'Kayıt bulunamadı.')} />
              ) : (
                pagedRows.map((row, index) => (
                  <tr key={row.supportRequestId}>
                    <td className="text-center text-xs font-bold text-slate-400 tabular-nums">{(safePage - 1) * pageSize + index + 1}</td>
                    <td className="table-number-cell font-mono text-xs text-slate-500">
                      <div className="table-number-cell__value">{row.ticketNoText}</div>
                    </td>
                    <td><DateCell value={row.createdAtUtc} locale={locale} /></td>
                    <td className="font-semibold"><TruncatedText text={row.subject} /></td>
                    <td className="font-semibold"><TruncatedText text={row.descriptionText} /></td>
                    <td>
                      <StatusPill
                        tone={row.centralSyncError ? 'danger' : isCentralSupportStatusResolved(row.centralStatus) ? 'success' : 'info'}
                        className={isCentralSupportSolutionApproval(row.centralStatus)
                          ? '!bg-orange-500 !text-white !ring-orange-500'
                          : !row.centralSyncError && !isCentralSupportStatusResolved(row.centralStatus)
                            ? '!bg-sky-100 !text-sky-700 !ring-sky-200'
                            : undefined}
                      >
                        {row.statusLabel}
                      </StatusPill>
                    </td>
                    {showResolvedAt ? (
                      <td className="whitespace-nowrap">
                        {row.resolvedAtUtc ? <DateCell value={row.resolvedAtUtc} locale={locale} /> : '-'}
                      </td>
                    ) : null}
                    <td className="actions-cell">
                      <div className="request-actions justify-center">
                        <Button type="button" variant="secondary" size="sm" onClick={() => setDetailId(row.supportRequestId)}>
                          {t('jobs.actions.details', 'Detaylar')}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          currentPage={safePage}
          pageSize={pageSize}
          totalCount={totalCount}
          onPageChange={setCurrentPage}
          onPageSizeChange={size => {
            setPageSize(size)
            setCurrentPage(1)
          }}
        />
      </section>

      <SupportRequestDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        variant="createOnly"
      />
      {detailItem ? (
        <SupportRequestDetailModal
          item={detailItem}
          userDisplayName={userDisplayName}
          ticketDisplayNo={formatLumespecSupportTicketNo(detailItem)}
          onConfirmed={() => {
            setScope('resolved')
            setCurrentPage(1)
          }}
          onClose={() => setDetailId(null)}
        />
      ) : null}
    </div>
  )
}
