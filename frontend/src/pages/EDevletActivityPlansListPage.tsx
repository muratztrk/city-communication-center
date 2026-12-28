import { FileText, Search, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import { Button } from '../components/ui/button'
import { EDevletActivityPlanDetailModal } from '../components/EDevletActivityPlanDetailModal'
import { ScopeChipAddressSearch } from '../components/ui/scope-chip-address-search'
import { ScopeChipDateRange } from '../components/ui/scope-chip-date-range'
import { matchesAddressSearch } from '../utils/bannerSearch'
import { DateCell } from '../components/ui/date-cell'
import { StatusPill } from '../components/ui/status-pill'
import { ClearPieFilterLink } from '../components/ui/ClearPieFilterLink'
import { FilterableTh } from '../components/ui/FilterableTh'
import { TablePagination } from '../components/ui/table-pagination'
import { TableEmptyStateRows } from '../components/ui/table-empty-state-rows'
import { useColumnFilters } from '../hooks/useColumnFilters'
import { useServerPagedGrid } from '../hooks/useServerPagedGrid'
import { useSortable } from '../hooks/useSortable'
import { getLocale, getStatusPillClass } from '../utils/localization'
import { muteNewRecordSoundWhileMounted } from '../utils/newRecordSoundSuppress'

interface ActivityPlanRow {
  planId: string
  planNumber: number | null
  planNumberYear: number | null
  createdAtUtc: string
  activityTypeName: string
  neighborhood: string | null
  street: string | null
  description: string
  status: string
}

type PlanRowView = ActivityPlanRow & {
  planNoDisplay: string
  addressDisplay: string
  statusLabel: string
}

type PlanScope = 'daily' | 'past' | 'all'

const SCOPE_FILTERS: Array<{ value: PlanScope; labelKey: string; fallback: string; chipClass: string }> = [
  // Günlük yeşil, Geçmiş turuncu, Tümü gri (#6abfa982).
  { value: 'daily', labelKey: 'edevletActivityPlans.scope.daily', fallback: 'Günlük Faaliyetler', chipClass: 'scope-chip--completed' },
  { value: 'past', labelKey: 'edevletActivityPlans.scope.past', fallback: 'Geçmiş Faaliyetler', chipClass: 'scope-chip--overdue' },
  { value: 'all', labelKey: 'edevletActivityPlans.scope.all', fallback: 'Tümü', chipClass: 'scope-chip--all' },
]

const SEARCH_COLUMN_KEYS = ['planNoDisplay', 'activityTypeName', 'neighborhood', 'street', 'description'] as const

function formatPlanNumber(planNumber: number | null, planNumberYear: number | null) {
  if (!planNumber || !planNumberYear) return '—'
  return `FN-${planNumberYear}-${planNumber}`
}

function formatDateTime(value: string | null | undefined, locale: string) {
  if (!value) return ''
  return new Date(value).toLocaleString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function isSameLocalDay(left: Date, right: Date) {
  return left.getFullYear() === right.getFullYear()
    && left.getMonth() === right.getMonth()
    && left.getDate() === right.getDate()
}

function isPlanInScope(createdAtUtc: string, scope: PlanScope) {
  const created = new Date(createdAtUtc)
  if (scope === 'all') return true
  const isToday = isSameLocalDay(created, new Date())
  return scope === 'daily' ? isToday : !isToday
}

export function EDevletActivityPlansListPage() {
  const { t, i18n } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const locale = getLocale(i18n.language)
  const scopeParam = searchParams.get('view')
  const scope: PlanScope = scopeParam === 'past' ? 'past' : scopeParam === 'all' ? 'all' : 'daily'
  const [plans, setPlans] = useState<ActivityPlanRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo, setFilterTo] = useState('')
  const [searchText, setSearchText] = useState('')
  const [addressSearch, setAddressSearch] = useState('')
  const [detailPlan, setDetailPlan] = useState<PlanRowView | null>(null)

  useEffect(() => muteNewRecordSoundWhileMounted(), [])

  const { sortKey: plansSortKey, sortDir: plansSortDir, toggleSort: _togglePlansSort, sortItems: sortPlans } = useSortable()
  const { filters: planFilters, setFilter: setPlanFilter, clearFilters: clearPlanFilters, matchesFilters: planMatchesFilters, hasActiveFilters: hasActivePlanColumnFilters } = useColumnFilters()
  const { trustedNetwork, serverPaged, serverTotalCount, loadGrid } = useServerPagedGrid()

  const loadPlans = useCallback(async () => {
    if (trustedNetwork === null) return
    setLoading(true)
    setError(null)
    try {
      setPlans(await loadGrid(
        () => api.getEDevletDailyActivityPlans(),
        grid => api.getEDevletDailyActivityPlansGrid(grid),
        { page: currentPage, pageSize, search: searchText, filters: planFilters, sortKey: plansSortKey, sortDir: plansSortDir, from: filterFrom, to: filterTo, addressSearch, view: scope },
      ))
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setLoading(false)
    }
  }, [t, trustedNetwork, loadGrid, currentPage, pageSize, searchText, planFilters, plansSortKey, plansSortDir, filterFrom, filterTo, addressSearch, scope])

  useEffect(() => {
    void loadPlans()
  }, [loadPlans])

  const getColumnValue = useCallback((key: string, plan: PlanRowView): string => {
    if (key === 'planNo') return plan.planNoDisplay
    if (key === 'address') return plan.addressDisplay
    if (key === 'createdAtUtc') return formatDateTime(plan.createdAtUtc, locale)
    return String((plan as unknown as Record<string, unknown>)[key] ?? '')
  }, [locale])

  const scopedPlans = useMemo(
    () => plans
      .filter(plan => serverPaged || isPlanInScope(plan.createdAtUtc, scope))
      .map(plan => ({
        ...plan,
        planNoDisplay: formatPlanNumber(plan.planNumber, plan.planNumberYear),
        addressDisplay: [plan.neighborhood, plan.street].filter(Boolean).join(' '),
        statusLabel: plan.status === 'Cancelled' ? t('edevletActivityPlans.detail.cancelled', 'Pasif') : t('edevletActivityPlans.detail.active', 'Aktif'),
      })),
    [plans, scope, t, serverPaged],
  )

  const visiblePlans = useMemo(() => {
    if (serverPaged) return scopedPlans
    let result = scopedPlans
    if (filterFrom || filterTo) {
      result = result.filter(plan => {
        const date = plan.createdAtUtc.slice(0, 10)
        if (filterFrom && date < filterFrom.slice(0, 10)) return false
        if (filterTo && date > filterTo.slice(0, 10)) return false
        return true
      })
    }
    if (searchText.trim()) {
      const query = searchText.toLocaleLowerCase('tr')
      result = result.filter(plan =>
        SEARCH_COLUMN_KEYS.some(key => {
          const display = key === 'planNoDisplay'
            ? plan.planNoDisplay
            : String(plan[key] ?? '')
          return display.toLocaleLowerCase('tr').includes(query)
        }),
      )
    }
    if (addressSearch.trim()) {
      result = result.filter(plan => matchesAddressSearch(addressSearch, plan.neighborhood, plan.street, null))
    }
    return result
  }, [addressSearch, scopedPlans, filterFrom, filterTo, searchText, serverPaged])

  const columnFilteredPlans = useMemo(
    () => serverPaged ? visiblePlans : visiblePlans.filter(plan => planMatchesFilters(plan, getColumnValue)),
    [visiblePlans, planMatchesFilters, getColumnValue, serverPaged],
  )

  const sortedPlans = useMemo(
    () => sortPlans(columnFilteredPlans),
    [columnFilteredPlans, sortPlans],
  )

  const paginatedPlans = useMemo(
    () => serverPaged ? sortedPlans : sortedPlans.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [sortedPlans, currentPage, pageSize, serverPaged],
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [scope, pageSize, filterFrom, filterTo, searchText, planFilters, sortedPlans.length])

  useEffect(() => {
    queueMicrotask(() => {
      setCurrentPage(1)
      clearPlanFilters()
    })
  }, [scope, clearPlanFilters])

  const togglePlansSort = (key: string) => {
    _togglePlansSort(key)
    setCurrentPage(1)
  }

  const activeScopeFilter = SCOPE_FILTERS.find(filter => filter.value === scope)

  const setScope = (nextScope: PlanScope) => {
    setSearchParams(current => {
      const next = new URLSearchParams(current)
      if (nextScope === 'daily') {
        next.delete('view')
      } else {
        next.set('view', nextScope)
      }
      return next
    }, { replace: true })
  }

  return (
    <div className="page-stack desktop-page-shell">
      <header className="sticky-page-header">
        <div className="page-header-row">
          <div className="space-y-1">
            {/* Banner 1. satır: seçili butonun metni (#6abfd2a7). */}
            <div className="page-kicker">{activeScopeFilter ? t(activeScopeFilter.labelKey, activeScopeFilter.fallback) : t('edevletActivityPlans.kicker', 'e-Devlet entegrasyonu')}</div>
            <h1 className="page-title">{t('edevletActivityPlans.title', 'e-Devlet Günlük Faaliyet Planları Listesi')}</h1>
            <p className="page-subtitle edevlet-banner-subtitle text-sm">
              {t('edevletActivityPlans.subtitle', 'Biriminize ait günlük faaliyet planlarını görüntüleyin ve yönetin.')}
            </p>
          </div>
          <div className="ml-auto mt-auto shrink-0">
            <div className="scope-chips-filters">
          <ClearPieFilterLink hasColumnFilters={hasActivePlanColumnFilters} onClearColumnFilters={clearPlanFilters} />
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

      <nav className="scope-chips edevlet-plans-chips" aria-label={t('edevletActivityPlans.title', 'e-Devlet Günlük Faaliyet Planları Listesi')}>
        {SCOPE_FILTERS.map(filter => (
          <button
            key={filter.value}
            type="button"
            className={`scope-chip ${filter.chipClass}${filter.value === scope ? ' active' : ''}`}
            onClick={() => setScope(filter.value)}
          >
            {t(filter.labelKey, filter.fallback)}
          </button>
        ))}
      </nav>

      {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

      {loading ? (
        <div className="loading">{t('common.loading')}</div>
      ) : (
        <section className="section-card desktop-page-fill">
          <div className="table-wrap desktop-panel-scroll">
            <table className="data-table jobs-table data-table--zebra edevlet-plans-table">
              <thead>
                <tr>
                  <th className="w-10 text-center">{t('common.rowNo', 'Sıra')}</th>
                  <FilterableTh filterKey="planNo" filterValue={planFilters['planNo'] ?? ''} onFilter={setPlanFilter} sortKey="planNoDisplay" currentSortKey={plansSortKey} sortDir={plansSortDir} onSort={togglePlansSort}>{t('edevletActivityPlans.columns.planNo', 'Faaliyet No')}</FilterableTh>
                  <FilterableTh filterKey="activityTypeName" filterValue={planFilters['activityTypeName'] ?? ''} onFilter={setPlanFilter} sortKey="activityTypeName" currentSortKey={plansSortKey} sortDir={plansSortDir} onSort={togglePlansSort}>{t('edevletActivityPlans.columns.activityType', 'Faaliyet Tipi')}</FilterableTh>
                  <FilterableTh filterKey="description" filterValue={planFilters['description'] ?? ''} onFilter={setPlanFilter} sortKey="description" currentSortKey={plansSortKey} sortDir={plansSortDir} onSort={togglePlansSort}>{t('edevletActivityPlans.columns.description', 'Açıklama')}</FilterableTh>
                  <FilterableTh filterKey="createdAtUtc" filterValue={planFilters['createdAtUtc'] ?? ''} onFilter={setPlanFilter} sortKey="createdAtUtc" currentSortKey={plansSortKey} sortDir={plansSortDir} onSort={togglePlansSort}>{t('edevletActivityPlans.columns.date', 'Tarih')}</FilterableTh>
                  <FilterableTh filterKey="address" filterValue={planFilters['address'] ?? ''} onFilter={setPlanFilter} sortKey="addressDisplay" currentSortKey={plansSortKey} sortDir={plansSortDir} onSort={togglePlansSort}>{t('edevletActivityPlans.columns.address', 'Adres Bilgisi')}</FilterableTh>
                  <FilterableTh filterKey="statusLabel" filterValue={planFilters['statusLabel'] ?? ''} onFilter={setPlanFilter} sortKey="statusLabel" currentSortKey={plansSortKey} sortDir={plansSortDir} onSort={togglePlansSort}>{t('edevletActivityPlans.columns.status', 'Durum')}</FilterableTh>
                  <th className="text-center">{t('edevletActivityPlans.columns.actions', 'İşlemler')}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedPlans.map((plan, index) => {
                  return (
                    <tr key={plan.planId}>
                      <td className="text-center text-xs font-bold text-slate-400 tabular-nums">{(currentPage - 1) * pageSize + index + 1}</td>
                      <td className="table-number-cell font-mono text-xs text-slate-500">
                        <div className="table-number-cell__value">{plan.planNoDisplay}</div>
                      </td>
                      <td>{plan.activityTypeName}</td>
                      <td className="max-w-xs truncate" title={plan.description}>{plan.description}</td>
                      <td><DateCell value={plan.createdAtUtc} locale={locale} /></td>
                      <td>
                        {plan.neighborhood || plan.street ? (
                          <>
                            {plan.neighborhood ? <div>{plan.neighborhood}</div> : null}
                            {plan.street ? <div className="text-xs text-slate-500">{plan.street}</div> : null}
                          </>
                        ) : '—'}
                      </td>
                      <td>
                        <StatusPill className={getStatusPillClass(plan.status === 'Cancelled' ? 'cancelled' : 'completed')}>
                          {plan.statusLabel}
                        </StatusPill>
                      </td>
                      <td className="actions-cell">
                        <div className="flex flex-wrap justify-center gap-2">
                          <Button type="button" size="sm" variant="secondary" className="gap-1.5" onClick={() => setDetailPlan(plan)}>
                            <FileText className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                            {t('jobs.actions.details', 'Detaylar')}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {sortedPlans.length === 0 ? (
                  <TableEmptyStateRows
                    columnCount={8}
                    message={
                      scope === 'daily'
                        ? t('edevletActivityPlans.emptyDaily', 'Bugün oluşturulmuş faaliyet planı bulunmuyor.')
                        : scope === 'all'
                          ? t('edevletActivityPlans.emptyAll', 'Faaliyet planı bulunmuyor.')
                          : t('edevletActivityPlans.emptyPast', 'Geçmiş faaliyet planı bulunmuyor.')
                    }
                  />
                ) : null}
              </tbody>
            </table>
          </div>
          <TablePagination
            totalCount={serverPaged ? (serverTotalCount ?? 0) : sortedPlans.length}
            pageSize={pageSize}
            currentPage={currentPage}
            onPageSizeChange={setPageSize}
            onPageChange={setCurrentPage}
          />
        </section>
      )}

      {detailPlan ? (
        <EDevletActivityPlanDetailModal
          planId={detailPlan.planId}
          planNoDisplay={detailPlan.planNoDisplay}
          locale={locale}
          onClose={() => setDetailPlan(null)}
          onSaved={() => { void loadPlans() }}
        />
      ) : null}

    </div>
  )
}
