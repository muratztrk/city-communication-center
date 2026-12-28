import type { TFunction } from 'i18next'
import { Check, ClipboardList, FileText, Info, MapPin, Paperclip, Search, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import { queryKeys } from '../api/queryKeys'
import { invalidateJobs } from '../api/cacheInvalidation'
import { DetailModalHeaderBrand } from '../components/branding/DetailModalHeaderBrand'
import { MyRequestSectionHeading } from '../components/jobs/my-request-detail/MyRequestSectionHeading'
import { Button } from '../components/ui/button'
import { ChannelIcon } from '../components/ui/channel-icon'
import { AddressDetailFields } from '../components/ui/AddressDetailFields'
import { ScopeChipAddressSearch } from '../components/ui/scope-chip-address-search'
import { ScopeChipDateRange } from '../components/ui/scope-chip-date-range'
import { CitizenAddressPeekButton } from '../components/jobs/my-request-detail/CitizenAddressPeekButton'
import { StackedFieldLabel, StackedFieldValue } from '../components/jobs/my-request-detail/StackedFieldValue'
import { JobProcessTimeline } from '../components/jobs/my-request-detail/JobProcessTimeline'
import type { JobProcessStep } from '../components/jobs/my-request-detail/buildJobProcessSteps'
import { JobsPage } from './JobsPage'
import { DateCell } from '../components/ui/date-cell'
import { GridStatusLabel } from '../components/ui/GridStatusLabel'
import { StatusPill } from '../components/ui/status-pill'
import { DueDatePill } from '../components/ui/due-date-pill'
import { ClearPieFilterLink } from '../components/ui/ClearPieFilterLink'
import { FilterableTh } from '../components/ui/FilterableTh'
import { TableEmptyStateRows } from '../components/ui/table-empty-state-rows'
import { TablePagination } from '../components/ui/table-pagination'
import { useAuth } from '../context/AuthContext'
import { useColumnFilters } from '../hooks/useColumnFilters'
import { useServerPagedGrid } from '../hooks/useServerPagedGrid'
import { useSortable } from '../hooks/useSortable'
import type { Department, EDevletBasvuruDetail, EDevletBasvuruSummary } from '../types/platform'
import { matchesAddressSearch } from '../utils/bannerSearch'
import { formatCitizenPhoneDisplay, getCitizenGridStatusDateFooterClass, getCitizenGridStatusDateUtc, getCitizenRequestStatusLabel, getCitizenRequestStatusTone, isCitizenProcessingReceivedOverdue } from '../utils/citizenRequests'
import { DetailModalTitle } from '../utils/detailModalTitle'
import { getChannelLabelColor } from '../utils/channelColors'
import { getLocale, getPriorityColorClass, getPriorityLabel, getSocialChannelLabel, getStatusPillClass } from '../utils/localization'
import { formatInformationNeighborhoods } from '../data/izmir-locations'
import { formatEdevletIncidentAddress, toTitleCaseTr } from '../utils/textNormalization'

type ConvertForm = {
  title: string
  description: string
  ownerDepartmentId: string
  targetDepartmentId: string
  priority: string
}

type BasvuruScope = 'pending' | 'approved' | 'all'

type BasvuruRowView = EDevletBasvuruSummary & {
  citizenName: string
  citizenRequestNo: string
  requestTitle: string
}

const DEFAULT_TITLE = 'e-Devlet Vatandaş Talebi'
const INFORMATION_TITLE = 'e-Devlet Vatandaş Bilgilendirilme İsteği'
const CANCELLATION_TITLE = 'e-Devlet Vatandaş Bilgilendirilme İsteği İptali'
const CANCELLATION_DESCRIPTION = 'Bilgilendirilme isteği İptali'

const EMPTY_FORM: ConvertForm = {
  title: '',
  description: '',
  ownerDepartmentId: '',
  targetDepartmentId: '',
  priority: 'Normal',
}

const SCOPE_FILTERS: Array<{ value: BasvuruScope; labelKey: string; fallback: string; chipClass: string }> = [
  { value: 'pending', labelKey: 'edevletBasvurular.scope.pending', fallback: 'Onay Bekleyen', chipClass: 'scope-chip--pending' },
  { value: 'approved', labelKey: 'edevletBasvurular.scope.approved', fallback: 'Onaylanan', chipClass: 'scope-chip--completed' },
  { value: 'all', labelKey: 'edevletBasvurular.scope.all', fallback: 'Tümü', chipClass: 'scope-chip--all' },
]

const SEARCH_COLUMN_KEYS = ['citizenRequestNo', 'citizenName', 'citizenPhone', 'requestTitle', 'basvuruTipi', 'description'] as const

function formatBasvuruTipi(value: string | null | undefined) {
  const folded = (value ?? '').trim().toLocaleLowerCase('tr')
  if (folded === 'oneri') return 'Öneri'
  if (folded === 'talep') return 'Talep'
  return value?.trim() || '—'
}

function citizenRequestNo(row: Pick<EDevletBasvuruSummary, 'citizenRequestNumber' | 'citizenRequestNumberYear'>) {
  if (!row.citizenRequestNumber || !row.citizenRequestNumberYear) return ''
  return `VT-${row.citizenRequestNumberYear}-${row.citizenRequestNumber}`
}

function canApprove(row: EDevletBasvuruSummary) {
  return row.status === 'PendingReview'
}

function isRecommendedDepartment(name: string) {
  const folded = name.toLocaleLowerCase('tr')
  return folded.includes('halk') || folded.includes('basın')
}

function isCancellationRequest(row: EDevletBasvuruSummary) {
  return Boolean(row.isCancellation)
}

function requestTitleOf(row: EDevletBasvuruSummary) {
  if (isCancellationRequest(row)) return CANCELLATION_TITLE
  return isInformationRequest(row) ? INFORMATION_TITLE : DEFAULT_TITLE
}

function requestDescriptionOf(row: EDevletBasvuruSummary) {
  if (isCancellationRequest(row)) return CANCELLATION_DESCRIPTION
  return row.description
}

function pendingProcessSteps(
  row: EDevletBasvuruSummary,
  t: (key: string, fallback: string) => string,
): JobProcessStep[] {
  const cancelled = row.status === 'Cancelled' || row.status === 'Rejected'
  const statusText = row.status === 'PendingReview'
    ? t('jobs.statusLabel.pendingApproval', 'Onay Bekleyen')
    : cancelled
      ? t('jobs.statusLabel.cancelled', 'İptal')
      : t('jobs.statusLabel.processingReceived', 'İşleme Alındı')
  return [
    {
      id: 'requestDate',
      label: t('incomingRequests.columns.requestDate', 'Talep Tarihi'),
      displayValue: '',
      dateTimeUtc: row.createdAtUtc,
      state: 'completed',
    },
    {
      id: 'status',
      label: t('jobs.columns.status', 'Durum'),
      displayValue: statusText,
      state: cancelled ? 'terminal-danger' : row.status === 'PendingReview' ? 'pending' : 'current',
    },
    {
      id: 'dueDate',
      label: t('jobs.columns.dueDate', 'Son Tarih'),
      displayValue: '—',
      state: 'upcoming',
    },
  ]
}

function isInformationRequest(row: EDevletBasvuruSummary) {
  return row.source === 'Bilgilendirme'
}

function edevletGridStatusLabel(
  row: { status: string; displayStatus?: string | null },
  t: (key: string, fallback: string) => string,
) {
  const code = row.displayStatus
    ?? (row.status === 'PendingReview' ? 'PendingApproval' : row.status === 'Rejected' || row.status === 'Cancelled' ? 'Cancelled' : 'ProcessingReceived')
  switch (code) {
    case 'Completed':
      return t('jobs.statusLabel.completed', 'Tamamlanan')
    case 'Cancelled':
      return t('jobs.statusLabel.cancelled', 'İptal')
    case 'InProgress':
      return t('jobs.statusLabel.inProgress', 'Yapılmakta')
    case 'Planned':
      return t('jobs.statusLabel.planned', 'Plana Alındı')
    case 'PendingApproval':
      return t('jobs.statusLabel.pendingApproval', 'Onay Bekleyen')
    default:
      return t('jobs.statusLabel.processingReceived', 'İşleme Alındı')
  }
}

function EdevletAllStatusCell({
  row,
  t,
  locale,
}: {
  row: EDevletBasvuruSummary
  t: TFunction
  locale: string
}) {
  const pending = row.displayStatus === 'PendingApproval' || (row.status === 'PendingReview' && !row.jobStatus)
  if (pending) {
    return (
      <StatusPill className={getStatusPillClass('pendingApproval')}>
        <GridStatusLabel t={t} label={t('jobs.statusLabel.pendingApproval', 'Onay Bekleyen')} />
      </StatusPill>
    )
  }

  const source = {
    status: row.jobStatus ?? (row.displayStatus === 'Cancelled' ? 'Cancelled' : 'Active'),
    dueDateUtc: row.dueDateUtc,
    completedAtUtc: row.jobCompletedAtUtc,
    updatedAtUtc: row.jobUpdatedAtUtc,
    createdAtUtc: row.createdAtUtc,
    taskCount: row.openTaskCount ?? 0,
    plannedAtUtc: row.jobPlannedAtUtc,
  }
  const statusDate = getCitizenGridStatusDateUtc(source)
  const statusDateText = statusDate
    ? new Date(statusDate).toLocaleString(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
    : null

  return (
    <StatusPill className={getStatusPillClass(getCitizenRequestStatusTone(source))}>
      <GridStatusLabel
        t={t}
        label={getCitizenRequestStatusLabel(t, source)}
        overdueSubline={isCitizenProcessingReceivedOverdue(source)}
        hideInProgressOverdueSubline={false}
        footer={statusDateText
          ? (
            <span className={`text-[0.68rem] font-bold ${getCitizenGridStatusDateFooterClass(source.status)}`}>
              {statusDateText}
            </span>
          )
          : undefined}
      />
    </StatusPill>
  )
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

function isInScope(scope: BasvuruScope, row: EDevletBasvuruSummary) {
  if (scope === 'all') return true
  return scope === 'pending'
    ? row.status === 'PendingReview'
    : row.status === 'ConvertedToJob'
}

export function EDevletBasvurularPage({ popupBasvuruId = null, onPopupClose }: {
  popupBasvuruId?: string | null
  onPopupClose?: () => void
} = {}) {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const locale = getLocale(i18n.language)
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const scopeParam = searchParams.get('view')
  const scope: BasvuruScope = scopeParam === 'approved' || scopeParam === 'all' ? scopeParam : 'pending'

  const [rows, setRows] = useState<EDevletBasvuruSummary[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchText, setSearchText] = useState('')
  const [addressSearch, setAddressSearch] = useState('')
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo, setFilterTo] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selected, setSelected] = useState<EDevletBasvuruSummary | null>(null)
  const [form, setForm] = useState<ConvertForm>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [detailJobId, setDetailJobId] = useState<string | null>(null)
  const [detail, setDetail] = useState<EDevletBasvuruDetail | null>(null)
  const [assignRow, setAssignRow] = useState<EDevletBasvuruSummary | null>(null)
  const [assignDepartmentId, setAssignDepartmentId] = useState('')

  const { sortKey, sortDir, toggleSort: _toggleSort, sortItems } = useSortable()
  const { filters, setFilter, clearFilters, matchesFilters, hasActiveFilters: hasActiveColumnFilters } = useColumnFilters()
  const { trustedNetwork, serverPaged, serverTotalCount, loadGrid } = useServerPagedGrid()

  const loadRows = useCallback(async () => {
    if (trustedNetwork === null) return
    setLoading(true)
    setError(null)
    try {
      const [basvurular, deptList] = await Promise.all([
        loadGrid(
          () => api.getEDevletBasvurular(),
          grid => api.getEDevletBasvurularGrid(undefined, grid),
          { page: currentPage, pageSize, search: searchText, filters, sortKey, sortDir, from: filterFrom, to: filterTo, addressSearch, view: scope },
        ),
        api.getDepartments(),
      ])
      setRows(basvurular)
      setDepartments(deptList)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic', 'Bir hata oluştu.'))
    } finally {
      setLoading(false)
    }
  }, [t, trustedNetwork, loadGrid, currentPage, pageSize, searchText, filters, sortKey, sortDir, filterFrom, filterTo, addressSearch, scope])

  useEffect(() => {
    void loadRows()
  }, [loadRows])

  const getColumnValue = useCallback((key: string, row: BasvuruRowView): string => {
    if (key === 'citizenName') return `${row.citizenName} ${formatCitizenPhoneDisplay(row.citizenPhone)}`
    if (key === 'citizenPhone') return formatCitizenPhoneDisplay(row.citizenPhone)
    if (key === 'citizenRequestNo') return row.citizenRequestNo
    if (key === 'requestTitle') return row.requestTitle
    if (key === 'destination') return row.targetDepartmentName ?? ''
    if (key === 'createdAtUtc') return formatDateTime(row.createdAtUtc, locale)
    if (key === 'dueDate') return formatDateTime(row.dueDateUtc, locale)
    if (key === 'displayStatus') return edevletGridStatusLabel(row, t)
    if (key === 'basvuruTipi') return formatBasvuruTipi(row.basvuruTipi)
    return String((row as unknown as Record<string, unknown>)[key] ?? '')
  }, [locale, t])

  const scopedRows = useMemo(
    () => rows
      .filter(row => serverPaged || isInScope(scope, row))
      .map(row => ({
        ...row,
        citizenName: toTitleCaseTr(`${row.citizenFirstName} ${row.citizenLastName}`.trim()),
        citizenRequestNo: citizenRequestNo(row),
        requestTitle: requestTitleOf(row),
      })),
    [rows, scope, serverPaged],
  )

  const visibleRows = useMemo(() => {
    if (serverPaged) return scopedRows
    let result = scopedRows
    if (filterFrom || filterTo) {
      result = result.filter(row => {
        const date = row.createdAtUtc.slice(0, 10)
        if (filterFrom && date < filterFrom.slice(0, 10)) return false
        if (filterTo && date > filterTo.slice(0, 10)) return false
        return true
      })
    }
    if (searchText.trim()) {
      const query = searchText.toLocaleLowerCase('tr')
      result = result.filter(row =>
        SEARCH_COLUMN_KEYS.some(key => {
          const display = key === 'citizenName'
            ? row.citizenName
            : key === 'citizenPhone'
              ? formatCitizenPhoneDisplay(row.citizenPhone)
              : key === 'citizenRequestNo'
                ? row.citizenRequestNo
                : key === 'requestTitle'
                  ? row.requestTitle
                  : String(row[key] ?? '')
          return display.toLocaleLowerCase('tr').includes(query)
        }),
      )
    }
    if (addressSearch.trim()) {
      result = result.filter(row => matchesAddressSearch(addressSearch, row.mahalleAdi, row.sokakCaddeAdi, row.disKapiNo))
    }
    return result
  }, [addressSearch, scopedRows, filterFrom, filterTo, searchText, serverPaged])

  const columnFilteredRows = useMemo(
    () => serverPaged ? visibleRows : visibleRows.filter(row => matchesFilters(row, getColumnValue)),
    [visibleRows, matchesFilters, getColumnValue, serverPaged],
  )

  const sortedRows = useMemo(
    () => sortItems(columnFilteredRows),
    [columnFilteredRows, sortItems],
  )

  const paginatedRows = useMemo(
    () => serverPaged ? sortedRows : sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [sortedRows, currentPage, pageSize, serverPaged],
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [scope, pageSize, filterFrom, filterTo, searchText, addressSearch, filters, sortedRows.length])

  useEffect(() => {
    if (!selected || selected.jobId) {
      setDetail(null)
      return
    }
    let cancelled = false
    void api.getEDevletBasvuru(selected.basvuruId)
      .then(next => { if (!cancelled) setDetail(next) })
      .catch(() => { if (!cancelled) setDetail(null) })
    return () => { cancelled = true }
  }, [selected])

  useEffect(() => {
    queueMicrotask(() => {
      setCurrentPage(1)
      clearFilters()
    })
  }, [scope, clearFilters])

  const toggleRowSort = (key: string) => {
    _toggleSort(key)
    setCurrentPage(1)
  }

  const setScope = (nextScope: BasvuruScope) => {
    setSearchParams(current => {
      const next = new URLSearchParams(current)
      if (nextScope === 'pending') {
        next.delete('view')
      } else {
        next.set('view', nextScope)
      }
      return next
    }, { replace: true })
  }

  const openBasvuruId = searchParams.get('open')
  useEffect(() => {
    if (!openBasvuruId || loading) return
    const row = rows.find(item => item.basvuruId === openBasvuruId)
    if (!row) return
    if (row.jobId) setDetailJobId(row.jobId)
    else {
      setSelected(row)
      setForm({
        title: DEFAULT_TITLE,
        description: row.description,
        ownerDepartmentId: user?.departmentId || departments[0]?.departmentId || '',
        targetDepartmentId: '',
        priority: 'Normal',
      })
    }
    setSearchParams(current => {
      const next = new URLSearchParams(current)
      next.delete('open')
      return next
    }, { replace: true })
  }, [openBasvuruId, loading, rows, departments, user?.departmentId, setSearchParams])

  useEffect(() => {
    if (!popupBasvuruId || loading) return
    const row = rows.find(item => item.basvuruId === popupBasvuruId)
    if (!row) return
    if (row.jobId) {
      if (detailJobId !== row.jobId) setDetailJobId(row.jobId)
      return
    }
    if (selected?.basvuruId === row.basvuruId) return
    setSelected(row)
    setForm({
      title: DEFAULT_TITLE,
      description: row.description,
      ownerDepartmentId: user?.departmentId || departments[0]?.departmentId || '',
      targetDepartmentId: '',
      priority: 'Normal',
    })
  }, [popupBasvuruId, loading, rows, selected?.basvuruId, detailJobId, departments, user?.departmentId])

  function closeSelected() {
    setSelected(null)
    if (popupBasvuruId) onPopupClose?.()
  }

  function openDetails(row: EDevletBasvuruSummary) {
    if (row.jobId) {
      setDetailJobId(row.jobId)
      return
    }
    openConvert(row)
  }

  function openConvert(row: EDevletBasvuruSummary) {
    setSelected(row)
    setForm({
      title: DEFAULT_TITLE,
      description: row.description,
      ownerDepartmentId: user?.departmentId || departments[0]?.departmentId || '',
      targetDepartmentId: '',
      priority: 'Normal',
    })
  }

  function openAssign(row: EDevletBasvuruSummary) {
    if (!isInformationRequest(row) && !row.description.trim()) {
      setError(t('edevletBasvurular.descriptionRequired', 'İş açıklaması zorunludur.'))
      return
    }
    setAssignDepartmentId('')
    setAssignRow(row)
  }

  async function submitAssign() {
    if (!assignRow || !assignDepartmentId) return
    const row = assignRow
    setSubmitting(true)
    setError(null)
    try {
      await api.convertEDevletBasvuruToJob(row.basvuruId, {
        title: requestTitleOf(row),
        description: row.description.trim() || (isInformationRequest(row) ? 'Bilgilendirilme isteği' : row.description),
        ownerDepartmentId: user?.departmentId || assignDepartmentId,
        priority: 'Normal',
        targetDepartmentIds: [assignDepartmentId],
      })
      const departmentName = departments.find(department => department.departmentId === assignDepartmentId)?.name ?? null
      setRows(current => current.map(item => item.basvuruId === row.basvuruId
        ? { ...item, status: 'ConvertedToJob', targetDepartmentName: departmentName }
        : item))
      if (selected?.basvuruId === row.basvuruId) setSelected(null)
      setAssignRow(null)
      if (popupBasvuruId) onPopupClose?.()
      invalidateJobs(queryClient)
      void queryClient.invalidateQueries({ queryKey: queryKeys.edevlet.pendingCount() })
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic', 'Bir hata oluştu.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={popupBasvuruId ? 'contents' : 'page-stack desktop-page-shell'}>
      {popupBasvuruId ? null : <>
      <header className="sticky-page-header">
        <div className="page-header-row">
          <div className="space-y-1">
            <div className="page-kicker">{t('edevletBasvurular.kicker', 'e-Devlet entegrasyonu')}</div>
            <h1 className="page-title">{t('nav.edevletBasvurular', 'e-Devlet Talep/Öneri Başvuruları')}</h1>
            <p className="page-subtitle text-base">
              {t('edevletBasvurular.subtitle', 'e-Devlet kapısından gelen başvurular operatör onayından sonra iş akışına alınır.')}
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

      <nav className="scope-chips" aria-label={t('nav.edevletBasvurular', 'e-Devlet Talep/Öneri Başvuruları')}>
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
              <ClearPieFilterLink hasColumnFilters={hasActiveColumnFilters} onClearColumnFilters={clearFilters} />
      </nav>

      {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

      {loading ? (
        <div className="loading">{t('common.loading')}</div>
      ) : (
        <section className="section-card desktop-page-fill">
          <div className="table-wrap desktop-panel-scroll">
            <table className="data-table jobs-table data-table--zebra my-requests-table incoming-requests-table edevlet-basvurular-table">
              <thead>
                <tr>
                  <th className="text-center">{t('common.rowNo', 'Sıra')}</th>
                  <FilterableTh filterKey="citizenRequestNo" filterValue={filters.citizenRequestNo ?? ''} onFilter={setFilter} sortKey="citizenRequestNo" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleRowSort}>{t('incomingRequests.columns.requestNo', 'Talep No')}</FilterableTh>
                  <FilterableTh className="citizen-message-approval-citizen-col" filterKey="citizenName" filterValue={filters.citizenName ?? ''} onFilter={setFilter} sortKey="citizenName" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleRowSort}>
                    <span className="inline-flex flex-col gap-1 leading-tight">
                      <span>{t('edevletBasvurular.citizenName', 'Vatandaş Adı')}</span>
                      <span className="text-[0.9em] font-bold leading-tight">{t('citizenMessageApproval.columns.citizenPhone', 'Telefon No')}</span>
                    </span>
                  </FilterableTh>
                  <FilterableTh filterKey="createdAtUtc" filterValue={filters.createdAtUtc ?? ''} onFilter={setFilter} sortKey="createdAtUtc" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleRowSort}>{t('incomingRequests.columns.requestDate', 'Talep Tarihi')}</FilterableTh>
                  <FilterableTh filterKey="requestTitle" filterValue={filters.requestTitle ?? ''} onFilter={setFilter} sortKey="requestTitle" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleRowSort}>{t('jobs.columns.title', 'Başlık')}</FilterableTh>
                  {scope === 'approved' ? (
                    <FilterableTh filterKey="destination" filterValue={filters.destination ?? ''} onFilter={setFilter} sortKey="destination" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleRowSort}>{t('jobs.columns.destination', 'Gittiği Yer')}</FilterableTh>
                  ) : null}
                  <FilterableTh filterKey="dueDate" filterValue={filters.dueDate ?? ''} onFilter={setFilter} sortKey="dueDate" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleRowSort}>{t('jobs.columns.dueDate', 'Son Tarih')}</FilterableTh>
                  {scope === 'all' ? (
                    <FilterableTh filterKey="displayStatus" filterValue={filters.displayStatus ?? ''} onFilter={setFilter} sortKey="displayStatus" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleRowSort}>{t('jobs.columns.status', 'Durum')}</FilterableTh>
                  ) : null}
                  <th>{t('jobs.columns.actions', 'İşlemler')}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRows.map((row, index) => (
                  <tr key={`${row.source ?? 'TalepOneri'}-${row.basvuruId}`}>
                    <td className="text-center text-xs font-bold text-slate-400 tabular-nums">{(currentPage - 1) * pageSize + index + 1}</td>
                    <td className="table-number-cell font-mono text-xs text-slate-500">
                      <div className="table-number-cell__value inline-flex items-center justify-center gap-1.5">
                        <ChannelIcon channel="EDevlet" className="size-3.5 shrink-0" />
                        <span>{row.citizenRequestNo || '—'}</span>
                      </div>
                    </td>
                    <td className="citizen-message-approval-citizen-cell">
                      <div className="font-semibold">{row.citizenName || '—'}</div>
                      <div className="citizen-message-approval-phone-value font-medium text-slate-600">{formatCitizenPhoneDisplay(row.citizenPhone)}</div>
                    </td>
                    <td><DateCell value={row.createdAtUtc} locale={locale} /></td>
                    <td className="font-semibold">{row.requestTitle}</td>
                    {scope === 'approved' ? <td>{row.targetDepartmentName || '—'}</td> : null}
                    <td className="text-center">
                      {row.status === 'PendingReview'
                        ? <DueDatePill value={null} locale={locale} />
                        : <DateCell value={row.dueDateUtc} locale={locale} />}
                    </td>
                    {scope === 'all' ? (
                      <td className="grid-col-status text-center">
                        <EdevletAllStatusCell row={row} t={t} locale={locale} />
                      </td>
                    ) : null}
                    <td className="actions-cell">
                      <div className="request-actions">
                        <Button size="sm" variant="secondary" className="inline-flex items-center gap-1.5" onClick={() => openDetails(row)}>
                          <FileText className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                          {t('jobs.actions.details', 'Detaylar')}
                        </Button>
                        {scope !== 'all' && canApprove(row) ? (
                          <Button size="sm" variant="success" className="inline-flex items-center gap-1.5" disabled={submitting} onClick={() => openAssign(row)}>
                            <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t('jobs.actions.approveOwner', 'Onayla')}
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
                {sortedRows.length === 0 ? (
                  <TableEmptyStateRows
                    columnCount={scope === 'approved' ? 8 : scope === 'all' ? 8 : 7}
                    message={
                      scope === 'pending'
                        ? t('edevletBasvurular.empty', 'Onay bekleyen e-Devlet başvurusu yok.')
                        : scope === 'approved'
                          ? t('edevletBasvurular.emptyApproved', 'Onaylanan e-Devlet başvurusu yok.')
                          : t('edevletBasvurular.emptyAll', 'e-Devlet başvurusu bulunmuyor.')
                    }
                  />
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
      </>}

      {selected ? createPortal(
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 p-4" role="presentation" onClick={closeSelected}>
          <section
            className="detail-modal-shell detail-modal-shell--my-request flex max-h-[min(90dvh,56rem)] w-full max-w-6xl flex-col overflow-hidden rounded-[var(--radius-2xl)] bg-white shadow-2xl"
            onClick={event => event.stopPropagation()}
          >
            <div className="detail-modal-header-layout detail-modal-header-mobile detail-modal-header-mobile--actions-grid my-request-detail-header shrink-0 px-6 py-3">
              <div className="detail-modal-header-title min-w-0">
                <div className="my-request-detail-header__title my-request-detail-header__title--preserve-case">
                  <DetailModalTitle title={DEFAULT_TITLE} />
                </div>
              </div>
              <DetailModalHeaderBrand />
              <div className="detail-modal-header-actions detail-modal-header-actions--mobile-grid flex shrink-0 flex-nowrap items-center gap-2">
                {canApprove(selected) ? (
                  <Button type="button" size="lg" variant="success" className="inline-flex items-center gap-1.5" disabled={submitting} onClick={() => openAssign(selected)}>
                    <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('jobs.actions.approveOwner', 'Onayla')}
                  </Button>
                ) : null}
                <button type="button" onClick={closeSelected} className="detail-modal-header-close flex size-9 items-center justify-center rounded-full bg-red-500 text-white shadow transition-colors hover:bg-red-600" aria-label={t('common.close', 'Kapat')}>
                  <X className="size-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <section className="my-request-detail-main form-card page-stack mb-5">
                <MyRequestSectionHeading icon={ClipboardList} tone="primary">
                  <span>{t('jobs.detail.requestInfo', 'Talep Detayları')}</span>
                </MyRequestSectionHeading>
                <div className="my-request-detail-main__grid overflow-hidden rounded-xl border border-slate-200 bg-white lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1.15fr)_minmax(0,1fr)]">
                  <div className="min-w-0 border-b border-slate-200 p-4 lg:border-b-0 lg:border-r">
                    <MyRequestSectionHeading icon={FileText} className="my-request-title-heading">
                      <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1">
                        <span className="min-w-0 font-semibold text-slate-900">{requestTitleOf(selected)}</span>
                        <span className="ml-auto flex max-w-full flex-col items-end justify-center gap-1 text-right">
                          <span className="inline-flex max-w-full items-center justify-end gap-1">
                            <span style={{ color: getChannelLabelColor('EDevlet') }}>
                              <ChannelIcon channel="EDevlet" className="size-3.5 shrink-0" />
                            </span>
                            <span className="max-w-full break-words text-xs font-semibold leading-tight text-slate-500">{citizenRequestNo(selected) || '—'}</span>
                          </span>
                          <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-bold leading-tight text-orange-600">{t('jobs.detail.citizenRequest', 'Vatandaş Talebi')}</span>
                        </span>
                      </span>
                    </MyRequestSectionHeading>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-5 text-slate-900">{requestDescriptionOf(selected).trim() || t('common.none', '—')}</p>
                  </div>
                  <div className="min-w-0 border-b border-slate-200 p-4 lg:border-b-0 lg:border-r">
                    <MyRequestSectionHeading icon={Info} className="job-detail-card-title--spread">
                      <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                        <span>{t('jobs.detail.requestInfoFields', 'Talep Bilgileri')}</span>
                        <span className="ml-auto flex shrink-0 items-center gap-3">
                          <span className="inline-flex items-center gap-0.5 text-[0.74rem] font-semibold" style={{ color: getChannelLabelColor('EDevlet') }}>
                            <ChannelIcon channel="EDevlet" className="size-3.5 shrink-0" />
                            {getSocialChannelLabel(t, 'EDevlet')}
                          </span>
                          <span className="flex flex-col items-end text-right leading-tight">
                            <span className="text-xs font-bold text-slate-500">{t('jobs.columns.priority', 'Öncelik')}</span>
                            <span className={`text-[11px] font-semibold ${getPriorityColorClass(form.priority)}`}>{getPriorityLabel(t, form.priority)}</span>
                          </span>
                        </span>
                      </span>
                    </MyRequestSectionHeading>
                    <div className="my-request-detail-fields divide-y divide-slate-100">
                      <div className="job-detail-field-row job-detail-field-row--request-info">
                        <div className="job-detail-field-row__label">
                          <span className="hidden md:inline">{t('jobs.detail.citizenNamePhone', 'Vatandaş Adı / Telefon No')}</span>
                          <StackedFieldLabel className="md:hidden" top={t('social.citizenName', 'Vatandaş Adı')} bottom={t('jobs.detail.citizenPhone', 'Telefon No')} />
                        </div>
                        <div className="job-detail-field-row__value">
                          <StackedFieldValue top={toTitleCaseTr(`${selected.citizenFirstName} ${selected.citizenLastName}`.trim()) || '—'} bottom={formatCitizenPhoneDisplay(detail?.phoneNumbers?.[0] || selected.citizenPhone)} secondaryClassName="citizen-contact-phone-value" />
                        </div>
                      </div>
                      {(detail?.email || selected.email)?.trim() ? (
                        <div className="job-detail-field-row job-detail-field-row--request-info">
                          <div className="job-detail-field-row__label">{t('jobs.detail.citizenEmail', 'Vatandaş / e-Posta')}</div>
                          <div className="job-detail-field-row__value">{(detail?.email || selected.email || '').trim()}</div>
                        </div>
                      ) : null}
                      {isInformationRequest(selected) ? (
                        <>
                          {isCancellationRequest(selected) ? null : (
                            <div className="job-detail-field-row job-detail-field-row--request-info">
                              <div className="job-detail-field-row__label">{t('edevletBasvurular.requestedNeighborhoods', 'Bilgi İstenen Mahalleler')}</div>
                              <div className="job-detail-field-row__value max-h-[10lh] overflow-y-auto font-semibold text-orange-600">{toTitleCaseTr(formatInformationNeighborhoods(selected.informationNeighborhoods) ?? '') || t('common.none', '—')}</div>
                            </div>
                          )}
                          <div className="job-detail-field-row job-detail-field-row--request-info">
                            <div className="job-detail-field-row__label">{t('edevletBasvurular.actionToTake', 'Alınacak Aksiyon')}</div>
                            <div className={`job-detail-field-row__value font-semibold ${isCancellationRequest(selected) ? 'text-red-600' : 'text-emerald-600'}`}>
                              {isCancellationRequest(selected)
                                ? t('edevletBasvurular.removePhoneFromSms', 'SMS sisteminden vatandaşımızın telefon numarası çıkarılmalıdır.')
                                : t('edevletBasvurular.addPhoneToSms', 'SMS sistemine vatandaşımızın telefon numarası eklenmelidir.')}
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="job-detail-field-row job-detail-field-row--request-info">
                            <div className="job-detail-field-row__label">{t('jobs.detail.citizenAddress', 'Vatandaş Adres Bilgisi')}</div>
                            <div className="job-detail-field-row__value">
                              <CitizenAddressPeekButton
                                plainText={toTitleCaseTr(detail?.openAddress?.trim() ?? '') || '—'}
                              />
                            </div>
                          </div>
                          <div className="job-detail-field-row job-detail-field-row--request-info">
                            <div className="job-detail-field-row__label">{t('edevletBasvurular.applicationType', 'Başvuru Türü')}</div>
                            <div className="job-detail-field-row__value">{formatBasvuruTipi(selected.basvuruTipi)}</div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="min-w-0 p-4">
                    <JobProcessTimeline
                      steps={pendingProcessSteps(selected, t)}
                      locale={locale}
                      showOverdueYesNo
                      overdueJobStatus={selected.status === 'Cancelled' ? 'Cancelled' : 'Active'}
                    />
                  </div>
                </div>
              </section>
              {isInformationRequest(selected) ? null : <div className="my-request-detail-bottom my-request-detail-bottom--attachments-only grid gap-4 lg:grid-cols-2">
                <section className="my-request-detail-card overflow-hidden rounded-xl border border-slate-200 bg-white p-4">
                  <MyRequestSectionHeading icon={MapPin}>
                    <span>{t('jobs.detail.addressInfo', 'Adres Bilgileri')}</span>
                  </MyRequestSectionHeading>
                  <AddressDetailFields
                    variant="my-request"
                    hideCoordinates
                    {...formatEdevletIncidentAddress({
                      neighborhood: detail?.mahalleAdi ?? selected.mahalleAdi,
                      street: detail?.sokakCaddeAdi ?? selected.sokakCaddeAdi,
                      streetNo: detail?.disKapiNo ?? selected.disKapiNo,
                      openAddress: detail?.icKapiNo,
                    })}
                  />
                </section>
                <section className="my-request-detail-card my-request-detail-card--attachments overflow-hidden rounded-xl border border-slate-200 bg-white p-4">
                  <MyRequestSectionHeading icon={Paperclip}>
                    <span>{t('jobs.detail.attachments', 'Talep Ekleri')}</span>
                  </MyRequestSectionHeading>
                  {detail?.attachments?.length ? (
                    <ul className="mt-2 grid gap-1 text-sm text-slate-700">
                      {detail.attachments.map(file => <li key={file.attachmentId}>{file.originalFileName}</li>)}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">{t('jobs.detail.noAttachments', 'Talep için ek bulunmamaktadır.')}</p>
                  )}
                </section>
              </div>}
            </div>
          </section>
        </div>,
        document.body,
      ) : null}
      {assignRow ? createPortal(
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4" role="presentation">
          <div className="relative w-full max-w-sm rounded-[var(--radius-2xl)] bg-white p-6 shadow-2xl" onClick={event => event.stopPropagation()} role="dialog" aria-modal="true">
            <button type="button" onClick={() => !submitting && setAssignRow(null)} aria-label={t('common.close', 'Kapat')} className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600">
              <X className="size-4" />
            </button>
            <h3 className="mb-3 border-b border-slate-200 pb-3 text-base font-bold text-slate-950">
              {t('edevletBasvurular.approveAndAssignDepartment', 'Onayla ve Birime Ata')}
            </h3>
            <p className="mb-4 text-sm text-slate-600">
              {t('edevletBasvurular.approveAndAssignDepartmentHelp', 'Talebi göndermek istediğiniz birimi seçiniz.')}
            </p>
            <div className="mb-4 flex max-h-48 flex-col gap-1 overflow-y-auto">
              {departments.map(department => (
                <label key={department.departmentId} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50">
                  <input
                    type="radio"
                    name="edevlet-department-assign"
                    className="size-4"
                    checked={assignDepartmentId === department.departmentId}
                    onChange={() => setAssignDepartmentId(department.departmentId)}
                  />
                  <span className="text-sm text-slate-800">
                    {department.name}
                    {isInformationRequest(assignRow) && isRecommendedDepartment(department.name) ? (
                      <span className="font-semibold text-emerald-600"> {t('edevletBasvurular.recommendedDepartment', '(Önerilen)')}</span>
                    ) : null}
                  </span>
                </label>
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <Button type="button" variant="success" disabled={submitting || !assignDepartmentId} onClick={() => void submitAssign()}>
                {submitting ? t('common.loading') : t('common.approve', 'Onayla')}
              </Button>
              <Button type="button" variant="secondary" disabled={submitting} onClick={() => setAssignRow(null)}>
                {t('common.cancel', 'Vazgeç')}
              </Button>
            </div>
          </div>
        </div>,
        document.body,
      ) : null}
      {detailJobId ? (
        <JobsPage
          detailOnly
          notificationJobId={detailJobId}
          detailContextOverride="edevlet"
          onNotificationDetailClose={() => {
            setDetailJobId(null)
            if (popupBasvuruId) onPopupClose?.()
          }}
        />
      ) : null}
    </div>
  )
}
