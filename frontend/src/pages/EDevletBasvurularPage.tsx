import { Check, FileText, Info, Search, X, XCircle } from 'lucide-react'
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
import { ScopeChipDateRange } from '../components/ui/scope-chip-date-range'
import { ConfirmDialog, type ConfirmDialogState } from '../components/ui/confirm-dialog'
import { DateCell } from '../components/ui/date-cell'
import { DueDatePill } from '../components/ui/due-date-pill'
import { ClearPieFilterLink } from '../components/ui/ClearPieFilterLink'
import { FilterableTh } from '../components/ui/FilterableTh'
import { TableEmptyStateRows } from '../components/ui/table-empty-state-rows'
import { TablePagination } from '../components/ui/table-pagination'
import { useAuth } from '../context/AuthContext'
import { useColumnFilters } from '../hooks/useColumnFilters'
import { useSortable } from '../hooks/useSortable'
import type { Department, EDevletBasvuruSummary, JobSummary } from '../types/platform'
import { DetailModalTitle } from '../utils/detailModalTitle'
import { getLocale } from '../utils/localization'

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

const SEARCH_COLUMN_KEYS = ['citizenRequestNo', 'citizenName', 'requestTitle', 'basvuruTipi', 'description'] as const

function citizenRequestNo(row: Pick<EDevletBasvuruSummary, 'citizenRequestNumber' | 'citizenRequestNumberYear'>) {
  if (!row.citizenRequestNumber || !row.citizenRequestNumberYear) return ''
  return `VT-${row.citizenRequestNumberYear}-${row.citizenRequestNumber}`
}

function canDecide(row: EDevletBasvuruSummary) {
  return row.status === 'PendingReview' && !isInformationRequest(row)
}

function isInformationRequest(row: EDevletBasvuruSummary) {
  return row.source === 'Bilgilendirme'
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
  if (isInformationRequest(row)) return false
  return scope === 'pending'
    ? row.status === 'PendingReview'
    : row.status === 'ConvertedToJob'
}

export function EDevletBasvurularPage() {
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
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo, setFilterTo] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selected, setSelected] = useState<EDevletBasvuruSummary | null>(null)
  const [form, setForm] = useState<ConvertForm>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [confirmState, setConfirmState] = useState<ConfirmDialogState | null>(null)

  const { sortKey, sortDir, toggleSort: _toggleSort, sortItems } = useSortable()
  const { filters, setFilter, clearFilters, matchesFilters, hasActiveFilters: hasActiveColumnFilters } = useColumnFilters()

  const loadRows = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [basvurular, deptList] = await Promise.all([
        api.getEDevletBasvurular(),
        api.getDepartments(),
      ])
      setRows(basvurular)
      setDepartments(deptList)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic', 'Bir hata oluştu.'))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    void loadRows()
  }, [loadRows])

  const getColumnValue = useCallback((key: string, row: BasvuruRowView): string => {
    if (key === 'citizenName') return row.citizenName
    if (key === 'citizenRequestNo') return row.citizenRequestNo
    if (key === 'requestTitle') return row.requestTitle
    if (key === 'createdAtUtc') return formatDateTime(row.createdAtUtc, locale)
    return String((row as unknown as Record<string, unknown>)[key] ?? '')
  }, [locale])

  const scopedRows = useMemo(
    () => rows
      .filter(row => isInScope(scope, row))
      .map(row => ({
        ...row,
        citizenName: `${row.citizenFirstName} ${row.citizenLastName}`.trim(),
        citizenRequestNo: citizenRequestNo(row),
        requestTitle: DEFAULT_TITLE,
      })),
    [rows, scope],
  )

  const visibleRows = useMemo(() => {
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
            : key === 'citizenRequestNo'
              ? row.citizenRequestNo
              : key === 'requestTitle'
                ? row.requestTitle
                : String(row[key] ?? '')
          return display.toLocaleLowerCase('tr').includes(query)
        }),
      )
    }
    return result
  }, [scopedRows, filterFrom, filterTo, searchText])

  const columnFilteredRows = useMemo(
    () => visibleRows.filter(row => matchesFilters(row, getColumnValue)),
    [visibleRows, matchesFilters, getColumnValue],
  )

  const sortedRows = useMemo(
    () => sortItems(columnFilteredRows),
    [columnFilteredRows, sortItems],
  )

  const paginatedRows = useMemo(
    () => sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [sortedRows, currentPage, pageSize],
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

  async function approveRow(row: EDevletBasvuruSummary) {
    const ownerDepartmentId = user?.departmentId || departments[0]?.departmentId || ''
    if (!ownerDepartmentId) {
      openConvert(row)
      return
    }
    if (!row.description.trim()) {
      setError(t('edevletBasvurular.descriptionRequired', 'İş açıklaması zorunludur.'))
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await api.convertEDevletBasvuruToJob(row.basvuruId, {
        title: DEFAULT_TITLE,
        description: row.description.trim(),
        ownerDepartmentId,
        priority: 'Normal',
        targetDepartmentIds: [],
      })
      setRows(current => current.map(item => item.basvuruId === row.basvuruId ? { ...item, status: 'ConvertedToJob' } : item))
      if (selected?.basvuruId === row.basvuruId) setSelected(null)
      invalidateJobs(queryClient)
      void queryClient.invalidateQueries({ queryKey: queryKeys.edevlet.pendingCount() })
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic', 'Bir hata oluştu.'))
    } finally {
      setSubmitting(false)
    }
  }

  function askReject(row: EDevletBasvuruSummary) {
    setConfirmState({
      title: t('jobs.actions.cancel', 'İptal Et'),
      titleTone: 'danger',
      message: t('edevletBasvurular.rejectConfirm', 'Bu e-Devlet başvurusu iptal edilsin mi?'),
      confirmLabel: t('jobs.actions.cancel', 'İptal Et'),
      variant: 'destructive',
      onConfirm: () => rejectRow(row),
    })
  }

  async function rejectRow(row: EDevletBasvuruSummary) {
    setSubmitting(true)
    setError(null)
    try {
      await api.rejectEDevletBasvuru(row.basvuruId)
      setRows(current => current.map(item => item.basvuruId === row.basvuruId ? { ...item, status: 'Rejected' } : item))
      if (selected?.basvuruId === row.basvuruId) setSelected(null)
      void queryClient.invalidateQueries({ queryKey: queryKeys.edevlet.pendingCount() })
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic', 'Bir hata oluştu.'))
    } finally {
      setSubmitting(false)
    }
  }

  async function submitConvert() {
    if (!selected) return
    setSubmitting(true)
    setError(null)
    try {
      const job: JobSummary = await api.convertEDevletBasvuruToJob(selected.basvuruId, {
        title: DEFAULT_TITLE,
        description: form.description.trim(),
        ownerDepartmentId: form.ownerDepartmentId,
        priority: form.priority,
        targetDepartmentIds: form.targetDepartmentId ? [form.targetDepartmentId] : [],
      })
      setRows(current => current.filter(row => row.basvuruId !== selected.basvuruId))
      setSelected(null)
      setForm(EMPTY_FORM)
      invalidateJobs(queryClient)
      void queryClient.invalidateQueries({ queryKey: queryKeys.edevlet.pendingCount() })
      void job
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic', 'Bir hata oluştu.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-stack desktop-page-shell">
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
            <table className="data-table jobs-table data-table--zebra my-requests-table incoming-requests-table">
              <thead>
                <tr>
                  <th className="w-10 text-center">{t('common.rowNo', 'Sıra')}</th>
                  <FilterableTh filterKey="citizenRequestNo" filterValue={filters.citizenRequestNo ?? ''} onFilter={setFilter} sortKey="citizenRequestNo" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleRowSort}>{t('incomingRequests.columns.requestNo', 'Talep No')}</FilterableTh>
                  <FilterableTh filterKey="createdAtUtc" filterValue={filters.createdAtUtc ?? ''} onFilter={setFilter} sortKey="createdAtUtc" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleRowSort}>{t('incomingRequests.columns.requestDate', 'Talep Tarihi')}</FilterableTh>
                  <FilterableTh filterKey="citizenName" filterValue={filters.citizenName ?? ''} onFilter={setFilter} sortKey="citizenName" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleRowSort}>{t('edevletBasvurular.citizenName', 'Vatandaş Adı')}</FilterableTh>
                  <FilterableTh filterKey="requestTitle" filterValue={filters.requestTitle ?? ''} onFilter={setFilter} sortKey="requestTitle" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleRowSort}>{t('jobs.columns.title', 'Başlık')}</FilterableTh>
                  <FilterableTh filterKey="dueDate" filterValue={filters.dueDate ?? ''} onFilter={setFilter} sortKey="dueDate" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleRowSort}>{t('jobs.columns.dueDate', 'Son Tarih')}</FilterableTh>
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
                    <td><DateCell value={row.createdAtUtc} locale={locale} /></td>
                    <td className="font-semibold">{row.citizenName || '—'}</td>
                    <td className="font-semibold">{row.requestTitle}</td>
                    <td className="text-center">
                      {row.status === 'PendingReview'
                        ? <DueDatePill value={null} locale={locale} />
                        : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="actions-cell">
                      <div className="request-actions">
                        <Button size="sm" variant="secondary" className="inline-flex items-center gap-1.5" onClick={() => openConvert(row)}>
                          <FileText className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                          {t('jobs.actions.details', 'Detaylar')}
                        </Button>
                        {canDecide(row) ? (
                          <Button size="sm" variant="success" className="inline-flex items-center gap-1.5" disabled={submitting} onClick={() => void approveRow(row)}>
                            <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t('jobs.actions.approveOwner', 'Onayla')}
                          </Button>
                        ) : null}
                        {canDecide(row) ? (
                          <Button size="sm" variant="destructive" className="inline-flex items-center gap-1.5" disabled={submitting} onClick={() => askReject(row)}>
                            <XCircle className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            {t('jobs.actions.cancel', 'İptal Et')}
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
                {sortedRows.length === 0 ? (
                  <TableEmptyStateRows
                    columnCount={7}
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
            totalCount={sortedRows.length}
            pageSize={pageSize}
            currentPage={currentPage}
            onPageSizeChange={setPageSize}
            onPageChange={setCurrentPage}
          />
        </section>
      )}

      {selected ? createPortal(
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 p-4" role="presentation" onClick={() => setSelected(null)}>
          <section
            className="detail-modal-shell flex max-h-[min(85dvh,52rem)] w-full max-w-3xl flex-col overflow-hidden rounded-[var(--radius-2xl)] bg-white shadow-2xl"
            onClick={event => event.stopPropagation()}
          >
            <div className="detail-modal-header-layout detail-modal-header-mobile detail-modal-header-mobile--actions-grid shrink-0 border-b border-slate-100 px-4 py-2">
              <div className="detail-modal-header-title min-w-0">
                <div className="text-[0.75rem] font-extrabold uppercase tracking-[0.18em] text-slate-600">
                  <DetailModalTitle title={DEFAULT_TITLE} />
                </div>
              </div>
              <DetailModalHeaderBrand />
              <div className="detail-modal-header-actions detail-modal-header-actions--mobile-grid flex shrink-0 flex-nowrap items-center gap-2">
                {canDecide(selected) ? (
                  <Button type="button" size="lg" variant="success" className="inline-flex items-center gap-1.5" disabled={submitting || !form.description.trim() || !form.ownerDepartmentId} onClick={() => void submitConvert()}>
                    <Check className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('jobs.actions.approveOwner', 'Onayla')}
                  </Button>
                ) : null}
                {canDecide(selected) ? (
                  <Button type="button" size="lg" variant="destructive" className="inline-flex items-center gap-1.5" disabled={submitting} onClick={() => askReject(selected)}>
                    <XCircle className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('jobs.actions.cancel', 'İptal Et')}
                  </Button>
                ) : null}
                <button type="button" onClick={() => setSelected(null)} className="detail-modal-header-close flex size-9 items-center justify-center rounded-full bg-red-500 text-white shadow transition-colors hover:bg-red-600" aria-label={t('common.close', 'Kapat')}>
                  <X className="size-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <section className="my-request-detail-main form-card overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="p-4">
                  <MyRequestSectionHeading icon={Info}>
                    <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                      <span>{t('jobs.detail.requestInfoFields', 'Talep Bilgileri')}</span>
                      <span className="font-mono text-xs font-semibold text-slate-500">{citizenRequestNo(selected) || '—'}</span>
                    </span>
                  </MyRequestSectionHeading>
                  <div className="my-request-detail-fields divide-y divide-slate-100">
                    {[
                      [t('edevletBasvurular.citizenName', 'Vatandaş Adı'), `${selected.citizenFirstName} ${selected.citizenLastName}`.trim() || '—'],
                      [t('jobs.fields.phone', 'Telefon'), selected.citizenPhone?.trim() || '—'],
                      [t('edevletBasvurular.applicationType', 'Başvuru Türü'), selected.basvuruTipi || '—'],
                      [t('jobs.fields.description', 'Talep Açıklama'), selected.description?.trim() || '—'],
                    ].map(([label, value]) => (
                      <div key={label} className="job-detail-field-row job-detail-field-row--request-info">
                        <div className="job-detail-field-row__label">{label}</div>
                        <div className="job-detail-field-row__value whitespace-pre-wrap">{value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
              {selected.citizenNotes.length > 0 ? (
                <div className="mt-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-slate-50 p-3 text-sm">
                  <div className="mb-1 font-semibold">{t('edevletBasvurular.citizenNotes', 'Vatandaş Notu')}</div>
                  <ul className="grid max-h-28 gap-1 overflow-y-auto">
                    {selected.citizenNotes.map(note => (
                      <li key={`${note.at}-${note.kind}`}>
                        <span className="text-xs text-slate-400">{formatDateTime(note.at, locale)}</span>{' '}
                        {note.kind === 'TekrarAcma' ? `${t('edevletBasvurular.reopened', 'Tekrar Açıldı')}: ` : ''}{note.text}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {canDecide(selected) ? (
                <div className="mt-4 grid gap-3">
                  <label className="grid gap-1 text-sm">
                    <span>{t('jobs.fields.ownerDepartment', 'Sahip Müdürlük')}</span>
                    <select className="rounded-[var(--radius-lg)] border border-[var(--color-border)] px-3 py-2" value={form.ownerDepartmentId} onChange={e => setForm({ ...form, ownerDepartmentId: e.target.value })}>
                      {departments.map(dept => (
                        <option key={dept.departmentId} value={dept.departmentId}>{dept.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="grid gap-1 text-sm">
                    <span>{t('jobs.fields.targetDepartment', 'Hedef Birim')}</span>
                    <select className="rounded-[var(--radius-lg)] border border-[var(--color-border)] px-3 py-2" value={form.targetDepartmentId} onChange={e => setForm({ ...form, targetDepartmentId: e.target.value })}>
                      <option value="">{t('common.optional', 'Opsiyonel')}</option>
                      {departments.filter(dept => dept.departmentId !== form.ownerDepartmentId).map(dept => (
                        <option key={dept.departmentId} value={dept.departmentId}>{dept.name}</option>
                      ))}
                    </select>
                  </label>
                </div>
              ) : null}
            </div>
          </section>
        </div>,
        document.body,
      ) : null}
      <ConfirmDialog state={confirmState} onClose={() => setConfirmState(null)} />
    </div>
  )
}
