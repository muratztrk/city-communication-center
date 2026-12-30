import { Search, X } from 'lucide-react'
import { lazy, Suspense, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'
import { queryKeys } from '../api/queryKeys'
import { Button } from '../components/ui/button'
import { ForwardedRequestBadge } from '../components/jobs/ForwardedRequestBadge'
import { ChannelIcon } from '../components/ui/channel-icon'
import { DateCell } from '../components/ui/date-cell'
import { FilterableTh } from '../components/ui/FilterableTh'
import { ScopeChipDateRange } from '../components/ui/scope-chip-date-range'
import { StatusPill } from '../components/ui/status-pill'
import { TableEmptyStateRows } from '../components/ui/table-empty-state-rows'
import { TablePagination } from '../components/ui/table-pagination'
import { TruncatedText } from '../components/ui/TruncatedText'
import { useColumnFilters } from '../hooks/useColumnFilters'
import { useServerPagedGrid } from '../hooks/useServerPagedGrid'
import { useSortable } from '../hooks/useSortable'
import type { JobListScope, JobSummary, ReturnedCitizenRequestGridRow, SocialMessage } from '../types/platform'
import { matchesAddressSearch, matchesBannerSearch } from '../utils/bannerSearch'
import { ScopeChipAddressSearch } from '../components/ui/scope-chip-address-search'
import { formatCitizenPhoneDisplay, formatCitizenRequestNumber } from '../utils/citizenRequests'
import { getLocale, getStatusPillClass } from '../utils/localization'
import { looksLikePhone } from '../utils/phoneDisplay'

const JobsPage = lazy(() => import('./JobsPage').then(module => ({ default: module.JobsPage })))

type ReturnedScope = 'pending' | 'forwarded' | 'all'

const RETURNED_SCOPE_FILTERS: Array<{
  value: ReturnedScope
  labelKey: string
  fallback: string
  chipClass: string
  apiScope: JobListScope | null
}> = [
  { value: 'pending', labelKey: 'returnedCitizenRequests.scope.pending', fallback: 'Bekleyen', chipClass: 'scope-chip--pending', apiScope: 'returned-to-operator' },
  { value: 'forwarded', labelKey: 'returnedCitizenRequests.scope.forwarded', fallback: 'Yönlendirilen', chipClass: 'scope-chip--completed', apiScope: 'returned-forwarded-by-operator' },
  { value: 'all', labelKey: 'returnedCitizenRequests.scope.all', fallback: 'Tümü', chipClass: 'scope-chip--all', apiScope: null },
]

type ReturnedCitizenRequestRow = {
  jobId: string
  displayNumber: string
  citizenName: string
  citizenPhone: string
  title: string
  returnDateUtc: string
  returnDateText: string
  destinationName: string
  forwardedDepartmentName: string
  forwardNote: string
  returnedReason: string
  forwarded: boolean
  channel?: string | null
  neighborhood?: string | null
  street?: string | null
  streetNo?: string | null
}

function getSocialMessageCitizenName(message: SocialMessage): string {
  if (message.citizenName?.trim()) return message.citizenName.trim()
  const handle = message.citizenHandle?.trim() ?? ''
  if (!handle || looksLikePhone(handle)) return '—'
  return handle.replace(/^@+/, '') || '—'
}

function getSocialMessageCitizenPhone(message: SocialMessage): string {
  if (message.citizenPhone?.trim()) return formatCitizenPhoneDisplay(message.citizenPhone)
  if (looksLikePhone(message.citizenHandle)) return formatCitizenPhoneDisplay(message.citizenHandle)
  return '—'
}

function resolveDestinationName(job: JobSummary): string {
  return job.returnedFromDepartmentName?.trim() || '—'
}

function resolveLatestTarget(job: JobSummary): { departmentName: string; notes: string } {
  const latest = [...(job.departments ?? [])]
    .filter(department => department.role === 'Target')
    .sort((left, right) => (right.requestedAtUtc ?? '').localeCompare(left.requestedAtUtc ?? ''))[0]
  return {
    departmentName: latest?.departmentName?.trim() || '—',
    notes: latest?.notes?.trim() || '—',
  }
}

function toReturnedRow(
  job: JobSummary,
  locale: string,
  socialByJobId: Map<string, SocialMessage>,
): ReturnedCitizenRequestRow {
  const linkedMessage = socialByJobId.get(job.jobId)
  const returnDateUtc = job.returnedToOperatorAtUtc ?? job.lastReturnedToOperatorAtUtc ?? ''
  const citizenName = job.citizenName?.trim()
    || (linkedMessage ? getSocialMessageCitizenName(linkedMessage) : '—')
  const citizenPhone = job.citizenPhone?.trim()
    ? formatCitizenPhoneDisplay(job.citizenPhone)
    : linkedMessage
      ? getSocialMessageCitizenPhone(linkedMessage)
      : '—'
  const forwardedTarget = resolveLatestTarget(job)

  return {
    jobId: job.jobId,
    displayNumber: formatCitizenRequestNumber(linkedMessage ?? job, locale),
    citizenName,
    citizenPhone,
    title: job.title?.trim() || '—',
    returnDateUtc,
    returnDateText: returnDateUtc ? new Date(returnDateUtc).toLocaleString(locale) : '—',
    destinationName: resolveDestinationName(job),
    forwardedDepartmentName: forwardedTarget.departmentName,
    forwardNote: forwardedTarget.notes,
    returnedReason: job.returnedToOperatorReason?.trim() || '—',
    forwarded: Boolean(job.hasInterDepartmentForward),
    neighborhood: job.neighborhood,
    street: job.street,
    streetNo: job.streetNo,
    channel: job.sourceType === 'EDevlet' ? 'EDevlet' : (linkedMessage?.channel ?? null),
  }
}

export function ReturnedCitizenRequestsPage() {
  const { t, i18n } = useTranslation()
  const locale = getLocale(i18n.language)
  const [pageSize, setPageSize] = useState(25)
  const [currentPage, setCurrentPage] = useState(1)
  const [searchText, setSearchText] = useState('')
  const [addressSearch, setAddressSearch] = useState('')
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo, setFilterTo] = useState('')
  const [scope, setScope] = useState<ReturnedScope>('pending')
  const [detailJobId, setDetailJobId] = useState<string | null>(null)
  const [detailRefreshKey, setDetailRefreshKey] = useState(0)

  const activeScopeFilter = RETURNED_SCOPE_FILTERS.find(filter => filter.value === scope) ?? RETURNED_SCOPE_FILTERS[0]
  const showForwardedColumns = scope === 'forwarded'
  const { sortKey, sortDir, toggleSort, sortItems } = useSortable()
  const { filters, setFilter, matchesFilters } = useColumnFilters()
  const { trustedNetwork, serverPaged, serverTotalCount, loadGrid } = useServerPagedGrid()

  const jobsQuery = useQuery({
    queryKey: queryKeys.jobs.returnedCitizenRequests(scope),
    enabled: trustedNetwork !== null && !serverPaged,
    queryFn: async () => {
      if (scope === 'all') {
        const [pending, forwarded, cancelled] = await Promise.all([
          api.getJobs('returned-to-operator'),
          api.getJobs('returned-forwarded-by-operator'),
          api.getJobs('returned-cancelled'),
        ])
        const byId = new Map<string, JobSummary>()
        for (const job of [...pending, ...forwarded, ...cancelled]) {
          byId.set(job.jobId, job)
        }
        return [...byId.values()]
      }
      return api.getJobs(activeScopeFilter.apiScope ?? 'returned-to-operator')
    },
  })

  const socialQuery = useQuery({
    queryKey: queryKeys.socialMessages.list(),
    queryFn: () => api.getSocialMessages(),
    enabled: trustedNetwork !== null && !serverPaged && (jobsQuery.data?.length ?? 0) > 0,
  })

  const socialByJobId = useMemo(() => {
    const map = new Map<string, SocialMessage>()
    for (const message of socialQuery.data ?? []) {
      if (message.jobId) map.set(message.jobId, message)
    }
    return map
  }, [socialQuery.data])

  const returnedGridQuery = useQuery({
    queryKey: ['ccc', 'jobs', 'returned-grid', scope, currentPage, pageSize, searchText, filters, sortKey, sortDir, filterFrom, filterTo, addressSearch],
    enabled: serverPaged,
    queryFn: () => loadGrid(
      async () => [] as ReturnedCitizenRequestGridRow[],
      grid => api.getReturnedCitizenRequestsGrid(grid),
      { page: currentPage, pageSize, search: searchText, filters, sortKey, sortDir, from: filterFrom, to: filterTo, addressSearch, view: scope },
    ),
  })

  const rows = useMemo(
    () => serverPaged
      ? (returnedGridQuery.data ?? []).map(row => ({ ...row, returnDateUtc: row.returnDateUtc ?? '', returnDateText: row.returnDateUtc ? new Date(row.returnDateUtc).toLocaleString(locale) : '—' }))
      : (jobsQuery.data ?? []).map(job => toReturnedRow(job, locale, socialByJobId)),
    [jobsQuery.data, locale, socialByJobId, serverPaged, returnedGridQuery.data],
  )

  const getColumnValue = (key: string, row: ReturnedCitizenRequestRow): string => {
    if (key === 'displayNumber') return row.displayNumber
    if (key === 'citizenName') return row.citizenName
    if (key === 'citizenPhone') return row.citizenPhone
    if (key === 'title') return row.title
    if (key === 'returnDateUtc') return row.returnDateText
    if (key === 'destinationName') return row.destinationName
    if (key === 'forwardedDepartmentName') return row.forwardedDepartmentName
    if (key === 'forwardNote') return row.forwardNote
    if (key === 'returnedReason') return row.returnedReason
    return String((row as unknown as Record<string, unknown>)[key] ?? '')
  }

  const filteredRows = useMemo(() => serverPaged ? rows : rows.filter(row => {
    if (filterFrom || filterTo) {
      const returnDate = row.returnDateUtc ? row.returnDateUtc.slice(0, 10) : ''
      if (filterFrom && returnDate && returnDate < filterFrom.slice(0, 10)) return false
      if (filterTo && returnDate && returnDate > filterTo.slice(0, 10)) return false
    }
    if (!matchesAddressSearch(addressSearch, row.neighborhood, row.street, row.streetNo)) return false
    if (!matchesBannerSearch(searchText, [
      row.displayNumber,
      row.citizenName,
      row.citizenPhone,
      row.title,
      row.destinationName,
      row.forwardedDepartmentName,
      row.forwardNote,
      row.returnedReason,
      row.returnDateText,
    ])) {
      return false
    }
    return matchesFilters(row, getColumnValue)
  }), [addressSearch, filterFrom, filterTo, matchesFilters, rows, searchText, serverPaged])

  const sortedRows = useMemo(() => {
    if (serverPaged) return filteredRows
    if (!sortKey) {
      return [...filteredRows].sort((a, b) => b.returnDateUtc.localeCompare(a.returnDateUtc))
    }
    return sortItems(filteredRows)
  }, [filteredRows, serverPaged, sortItems, sortKey])

  const totalCount = serverPaged ? (serverTotalCount ?? 0) : sortedRows.length
  const safePage = Math.min(currentPage, Math.max(1, Math.ceil(totalCount / pageSize) || 1))
  const pagedRows = serverPaged ? sortedRows : sortedRows.slice((safePage - 1) * pageSize, safePage * pageSize)

  const error = serverPaged
    ? (returnedGridQuery.error instanceof Error ? returnedGridQuery.error.message : returnedGridQuery.error ? t('common.error') : '')
    : jobsQuery.error
    ? jobsQuery.error instanceof Error ? jobsQuery.error.message : t('common.error')
    : ''

  const handleFilter = (key: string, value: string) => {
    setFilter(key, value)
    setCurrentPage(1)
  }

  const handleSort = (key: string) => {
    toggleSort(key)
    setCurrentPage(1)
  }

  if (serverPaged ? returnedGridQuery.isLoading : jobsQuery.isLoading) {
    return <div className="loading">{t('common.loading')}</div>
  }

  return (
    <div className="page-stack desktop-page-shell">
      <header className="sticky-page-header">
        <div className="page-header-row">
          <div className="space-y-1">
            <div className="page-kicker">{t(activeScopeFilter.labelKey, activeScopeFilter.fallback)}</div>
            <h1 className="page-title">{t('nav.returnedCitizenRequests', 'İade Edilen Talepler').replace('\n', ' ')}</h1>
            <p className="page-subtitle">{t('returnedCitizenRequests.subtitle', 'Birimlerden operatöre iade edilen vatandaş talepleri.')}</p>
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
                  onChange={event => {
                    setSearchText(event.target.value)
                    setCurrentPage(1)
                  }}
                />
                {searchText ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchText('')
                      setCurrentPage(1)
                    }}
                    className="scope-chip-search-clear shrink-0 font-extrabold text-red-600 transition-colors hover:text-red-700"
                    aria-label={t('common.clear', 'Temizle')}
                  >
                    <X className="size-3.5" strokeWidth={3} />
                  </button>
                ) : null}
              </div>
              <ScopeChipDateRange
                from={filterFrom}
                to={filterTo}
                onFromChange={value => {
                  setFilterFrom(value)
                  setCurrentPage(1)
                }}
                onToChange={value => {
                  setFilterTo(value)
                  setCurrentPage(1)
                }}
                forceDown
              />
            </div>
          </div>
        </div>
      </header>

      <nav className="scope-chips" aria-label={t('returnedCitizenRequests.title', 'İade Edilen Talepler')}>
        {RETURNED_SCOPE_FILTERS.map(filter => (
          <button
            key={filter.value}
            type="button"
            className={`scope-chip ${filter.chipClass}${filter.value === scope ? ' active' : ''}`}
            onClick={() => {
              setScope(filter.value)
              setCurrentPage(1)
            }}
          >
            {t(filter.labelKey, filter.fallback)}
          </button>
        ))}
      </nav>

      {error ? <div className="error">{t('common.error')}: {error}</div> : null}

      <section className="section-card desktop-page-fill">
        <div className="table-wrap desktop-panel-scroll">
          <table className="data-table jobs-table data-table--zebra social-messages-table returned-citizen-requests-table">
            <thead>
              <tr>
                <th className="w-12 text-center">{t('common.rowNo', 'Sıra')}</th>
                <FilterableTh
                  filterKey="displayNumber"
                  filterValue={filters.displayNumber ?? ''}
                  onFilter={handleFilter}
                  sortKey="displayNumber"
                  currentSortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                >
                  <span className="inline-flex whitespace-nowrap leading-tight">
                    <span>{t('returnedCitizenRequests.columns.requestNumber', 'Vatandaş Talep No')}</span>
                  </span>
                </FilterableTh>
                <FilterableTh
                  className="returned-citizen-name-col"
                  filterKey="citizenName"
                  filterValue={filters.citizenName ?? ''}
                  onFilter={handleFilter}
                  sortKey="citizenName"
                  currentSortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                >
                  <span className="inline-flex flex-col gap-1 leading-tight">
                    <span>{t('returnedCitizenRequests.columns.citizenName', 'Vatandaş Adı')}</span>
                    <span className="text-[0.9em] font-bold leading-tight">{t('jobs.detail.citizenPhone', 'Telefon No')}</span>
                  </span>
                </FilterableTh>
                <FilterableTh
                  filterKey="title"
                  filterValue={filters.title ?? ''}
                  onFilter={handleFilter}
                  sortKey="title"
                  currentSortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                >
                  {t('returnedCitizenRequests.columns.title', 'Başlık')}
                </FilterableTh>
                <FilterableTh
                  className="min-w-[11.5rem] whitespace-nowrap"
                  filterKey="returnDateUtc"
                  filterValue={filters.returnDateUtc ?? ''}
                  onFilter={handleFilter}
                  sortKey="returnDateUtc"
                  currentSortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                >
                  {t('returnedCitizenRequests.columns.returnDate', 'İade Tarihi')}
                </FilterableTh>
                <FilterableTh
                  filterKey="destinationName"
                  filterValue={filters.destinationName ?? ''}
                  onFilter={handleFilter}
                  sortKey="destinationName"
                  currentSortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                >
                  {t('returnedCitizenRequests.columns.destination', 'Geldiği Yer')}
                </FilterableTh>
                <FilterableTh
                  filterKey="returnedReason"
                  filterValue={filters.returnedReason ?? ''}
                  onFilter={handleFilter}
                  sortKey="returnedReason"
                  currentSortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                >
                  {t('returnedCitizenRequests.columns.returnedReason', 'İade Sebebi')}
                </FilterableTh>
                {showForwardedColumns ? (
                  <>
                    <FilterableTh
                      filterKey="forwardedDepartmentName"
                      filterValue={filters.forwardedDepartmentName ?? ''}
                      onFilter={handleFilter}
                      sortKey="forwardedDepartmentName"
                      currentSortKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    >
                      {t('returnedCitizenRequests.columns.forwardedDepartment', 'Yönlendirilen Birim')}
                    </FilterableTh>
                    <FilterableTh
                      filterKey="forwardNote"
                      filterValue={filters.forwardNote ?? ''}
                      onFilter={handleFilter}
                      sortKey="forwardNote"
                      currentSortKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    >
                      {t('returnedCitizenRequests.columns.forwardNote', 'Yönlendirme Notu')}
                    </FilterableTh>
                  </>
                ) : null}
                <th>{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {pagedRows.map((row, index) => (
                <tr key={row.jobId}>
                  <td className="text-center text-xs font-bold text-slate-400 tabular-nums">{(safePage - 1) * pageSize + index + 1}</td>
                  <td className={`table-number-cell font-mono text-xs text-slate-500${row.forwarded ? ' table-number-cell--forwarded' : ''}`}>
                    <div className="table-number-cell__value flex w-full flex-col items-center justify-center gap-0.5 text-center">
                      <span className="inline-flex items-center justify-center gap-1.5">
                        {row.channel ? <ChannelIcon channel={row.channel} className="size-3.5 shrink-0" /> : null}
                        <span>{row.displayNumber}</span>
                      </span>
                      {row.forwarded ? <ForwardedRequestBadge jobId={row.jobId} /> : null}
                    </div>
                  </td>
                  <td className="citizen-message-approval-citizen-cell returned-citizen-name-col">
                    <div className="font-semibold">{row.citizenName}</div>
                    <div className="citizen-message-approval-phone-value font-medium text-slate-600">{row.citizenPhone}</div>
                  </td>
                  <td className="font-semibold">
                    <TruncatedText text={row.title} className="cell-title" />
                  </td>
                  <td className="whitespace-nowrap"><DateCell value={row.returnDateUtc} locale={locale} /></td>
                  <td><span className="font-semibold text-slate-700">{row.destinationName}</span></td>
                  <td>
                    <TruncatedText text={row.returnedReason} className="cell-title" />
                  </td>
                  {showForwardedColumns ? (
                    <>
                      <td>
                        {row.forwardedDepartmentName !== '—' ? (
                          <StatusPill className={`${getStatusPillClass('completed')} max-w-full whitespace-normal`}>
                            {row.forwardedDepartmentName}
                          </StatusPill>
                        ) : (
                          <span className="font-semibold text-slate-700">{row.forwardedDepartmentName}</span>
                        )}
                      </td>
                      <td>
                        <TruncatedText text={row.forwardNote} className="cell-title" />
                      </td>
                    </>
                  ) : null}
                  <td>
                    <div className="flex justify-center">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => setDetailJobId(row.jobId)}
                      >
                        {t('jobs.actions.details', 'Detaylar')}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {sortedRows.length === 0 ? (
                <TableEmptyStateRows columnCount={showForwardedColumns ? 10 : 8} message={t('returnedCitizenRequests.empty', 'İade edilmiş talep yok.')} />
              ) : null}
            </tbody>
          </table>
        </div>
        <TablePagination
          totalCount={totalCount}
          pageSize={pageSize}
          currentPage={safePage}
          onPageChange={setCurrentPage}
          onPageSizeChange={size => {
            setPageSize(size)
            setCurrentPage(1)
          }}
        />
      </section>

      {detailJobId ? (
        <Suspense fallback={<div className="loading">{t('common.loading')}</div>}>
          <JobsPage
            key={`${detailJobId}-${detailRefreshKey}`}
            mode="myRequests"
            fixedScope="mine"
            detailOnly
            detailContextOverride="returned"
            notificationJobId={detailJobId}
            onNotificationDetailClose={() => {
              setDetailJobId(null)
              setDetailRefreshKey(current => current + 1)
            }}
            onReturnedForwardSuccess={() => {
              setScope('forwarded')
              setCurrentPage(1)
            }}
            onReturnedCancelSuccess={() => {
              setDetailJobId(null)
              setDetailRefreshKey(current => current + 1)
              void returnedGridQuery.refetch()
            }}
          />
        </Suspense>
      ) : null}
    </div>
  )
}
