import { AlertTriangle, ArrowLeft, ArrowUp, CalendarClock, CalendarDays, Clock3, LogOut, Monitor, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { restoreSessionFromCookie } from '../api/auth'
import { touchSessionActivity } from '../utils/sessionActivity'
import { api } from '../api/client'
import { AppFooter } from '../components/layout/AppFooter'
import { Button } from '../components/ui/button'
import { ChannelIcon } from '../components/ui/channel-icon'
import { FilterableTh } from '../components/ui/FilterableTh'
import { ReporterDepartmentName } from '../components/ui/ReporterDepartmentName'
import { SingleSelectDropdown } from '../components/ui/single-select-dropdown'
import { reporterGridValueClass, hasConcreteNumberDisplay } from '../utils/reporterHighlight'
import { TablePagination } from '../components/ui/table-pagination'
import { useColumnFilters } from '../hooks/useColumnFilters'
import { useServerPagedGrid } from '../hooks/useServerPagedGrid'
import { useSortable } from '../hooks/useSortable'
import type { JobSummary, SocialMessage, Task, WallboardGridRow } from '../types/platform'
import { isCitizenRequestJob } from '../utils/citizenRequests'
import {
  clearWallboardTabHeartbeat,
  muteNewRecordSoundWhileMounted,
  pulseWallboardTabHeartbeat,
  suppressNewRecordSound,
} from '../utils/newRecordSoundSuppress'
import { getLocale, getPriorityColorClass, getPriorityLabel, shouldShowGridPrioritySubline } from '../utils/localization'

type WallboardSource = 'internal' | 'external' | 'citizen'

interface WallboardItem {
  id: string
  title: string
  source: WallboardSource
  priority: string | null
  dueDateUtc: string | null
  createdAtUtc: string | null
  jobNumber: string | null
  requestNo: string | null
  taskNumber: string | null
  requestLocation: string | null
  requestCreator: string | null
  sourceChannel: string | null
  taskOwner: string | null
  isReporterRequest: boolean
}

const OPEN_TASK_STATUSES = new Set(['Waiting', 'Assigned', 'InProgress', 'RevisionRequested'])
const REFRESH_OPTIONS = [
  { value: 60_000, labelKey: 'wallboard.refreshOptions.oneMinute', fallback: '1 dakika' },
  { value: 600_000, labelKey: 'wallboard.refreshOptions.tenMinutes', fallback: '10 dakika' },
  { value: 1_800_000, labelKey: 'wallboard.refreshOptions.thirtyMinutes', fallback: '30 dakika' },
]

function isCitizenSource(sourceType?: string | null) {
  return sourceType === 'SocialMessage' || sourceType === 'CitizenRequest' || sourceType === 'EDevlet'
}

function getCitizenChannel(job: JobSummary | undefined, socialByJobId: Map<string, SocialMessage>): string | null {
  if (!job || !isCitizenSource(job.sourceType)) return null
  const socialChannel = socialByJobId.get(job.jobId)?.channel
  if (socialChannel) return socialChannel
  if (job.sourceType === 'EDevlet') return 'EDevlet'
  return null
}

function getDueTone(dueDateUtc: string | null) {
  if (!dueDateUtc) return 'normal'
  const dueTime = new Date(dueDateUtc).getTime()
  const now = Date.now()
  const oneDay = 24 * 60 * 60 * 1000
  if (dueTime < now) return 'danger'
  if (dueTime - now <= oneDay) return 'warning'
  return 'normal'
}

function formatDate(value: string | null, locale: string) {
  if (!value) return locale.startsWith('tr') ? 'Belirsiz' : 'Unspecified'
  return new Date(value).toLocaleString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatTime(value: Date, locale: string) {
  return value.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function formatClockDate(value: Date, locale: string) {
  return value.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function getPriorityRank(priority: string | null) {
  if (priority === 'Critical') return 0
  if (priority === 'High') return 1
  if (priority === 'Normal') return 2
  return 3
}

function formatNumber(num: number | null | undefined, year: number | null | undefined): string | null {
  if (!num) return null
  return year ? `${year}/${num}` : String(num)
}

// Görev No, uygulama genelindeki gösterimle aynı olmalı: "G-{yıl}-{no}" (card 594).
function formatTaskNumber(num: number | null | undefined, year: number | null | undefined): string | null {
  if (!num) return null
  return `G-${year ?? new Date().getFullYear()}-${num}`
}

function formatWallboardRequestNo(job: JobSummary | undefined): string | null {
  if (!job) return null
  if (isCitizenRequestJob(job) && job.citizenRequestNumber != null) {
    return `VT-${job.citizenRequestNumberYear ?? new Date().getFullYear()}-${job.citizenRequestNumber}`
  }
  if (job.jobNumber != null) {
    return `T-${job.jobNumberYear ?? new Date().getFullYear()}-${job.jobNumber}`
  }
  return null
}

function buildWallboardItems(tasks: Task[], jobs: JobSummary[], socialMessages: SocialMessage[]): WallboardItem[] {
  const jobsById = new Map(jobs.map(job => [job.jobId, job]))
  const socialByJobId = new Map(socialMessages.flatMap(message => message.jobId ? [[message.jobId, message] as const] : []))

  return tasks
    .filter(task => task.jobSourceType !== 'Routine' && OPEN_TASK_STATUSES.has(task.currentStatus) && task.taskNumber != null)
    .map(task => {
      const job = jobsById.get(task.jobId)
      const source: WallboardSource = isCitizenSource(job?.sourceType)
        ? 'citizen'
        : job?.requestType === 'ExternalUnit'
          ? 'external'
          : 'internal'
      return {
        id: `task-${task.taskId}`,
        title: task.title,
        source,
        priority: task.priority,
        dueDateUtc: task.dueDateUtc,
        createdAtUtc: task.createdAtUtc ?? null,
        jobNumber: formatNumber(job?.jobNumber, job?.jobNumberYear),
        requestNo: formatWallboardRequestNo(job),
        taskNumber: formatTaskNumber(task.taskNumber, task.taskNumberYear),
        requestLocation: job?.ownerDepartmentName ?? null,
        requestCreator: job?.createdByDisplayName ?? null,
        sourceChannel: getCitizenChannel(job, socialByJobId),
        taskOwner: task.assignedUserDisplayName ?? task.ownerDisplayName ?? null,
        isReporterRequest: job?.createdByRoleCode === 'Reporter',
      }
    })
    .sort((a, b) => {
      // En yeni görev en üstte: birincil sıralama oluşturulma tarihine göre azalan.
      const createdDelta = new Date(b.createdAtUtc ?? 0).getTime() - new Date(a.createdAtUtc ?? 0).getTime()
      if (createdDelta !== 0) return createdDelta
      const priorityDelta = getPriorityRank(a.priority) - getPriorityRank(b.priority)
      if (priorityDelta !== 0) return priorityDelta
      const aDue = a.dueDateUtc ? new Date(a.dueDateUtc).getTime() : Number.MAX_SAFE_INTEGER
      const bDue = b.dueDateUtc ? new Date(b.dueDateUtc).getTime() : Number.MAX_SAFE_INTEGER
      return aDue - bDue
    })
}

type WallboardStatFilter = 'total' | 'internal' | 'external' | 'overdue'

function isOverdueItem(item: WallboardItem): boolean {
  if (!item.dueDateUtc) return false
  return new Date(item.dueDateUtc).getTime() < Date.now()
}

export function WallboardPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const locale = getLocale(i18n.language)
  const wallboardRef = useRef<HTMLElement>(null)
  // Ekrana Yansıt açıkken bu sekme ve diğer sekmelerde bildirim sesi çalmaz (#4103).
  useEffect(() => {
    suppressNewRecordSound()
    pulseWallboardTabHeartbeat()
    const heartbeatId = window.setInterval(pulseWallboardTabHeartbeat, 15_000)
    const cleanupMute = muteNewRecordSoundWhileMounted()
    const onHide = () => {
      if (document.visibilityState === 'hidden') pulseWallboardTabHeartbeat()
    }
    const onPageHide = () => clearWallboardTabHeartbeat()
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', onPageHide)
    return () => {
      window.clearInterval(heartbeatId)
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', onPageHide)
      clearWallboardTabHeartbeat()
      cleanupMute()
    }
  }, [])
  const [items, setItems] = useState<WallboardItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // Canlı saat: saniye saysın diye her saniye güncellenir (card 676).
  const [now, setNow] = useState<Date>(() => new Date())
  const [refreshIntervalMs, setRefreshIntervalMs] = useState(60_000)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [statFilter, setStatFilter] = useState<WallboardStatFilter>('total')
  const { sortKey, sortDir, toggleSort, sortItems } = useSortable()
  const { filters, setFilter, matchesFilters } = useColumnFilters()
  const { trustedNetwork, serverPaged, serverTotalCount, serverChipCounts, loadGrid } = useServerPagedGrid()
  const refreshOptions = useMemo(() => REFRESH_OPTIONS.map(option => ({
    value: String(option.value),
    label: t(option.labelKey, option.fallback),
  })), [t])

  const loadBoard = useCallback(async (silent = false) => {
    if (trustedNetwork === null) return
    if (!silent) setLoading(true)
    setError(null)

    try {
      // Otomatik yenile cookie'yi kaydırır; erişim jetonu dolunca oturum düşmez (#4194).
      const session = await restoreSessionFromCookie()
      if (!session) {
        setError(t('common.error'))
        return
      }
      touchSessionActivity()

      if (trustedNetwork === false) {
        const rows = await loadGrid(
          async () => [] as WallboardGridRow[],
          grid => api.getWallboardGrid(grid),
          {
            page,
            pageSize,
            filters,
            sortKey,
            sortDir,
            view: statFilter,
          },
        )
        setItems(rows)
        return
      }

      const [tasks, jobs, socialMessages] = await Promise.all([
        api.getTasks('all'),
        api.getJobs('active'),
        api.getSocialMessages().catch(() => [] as SocialMessage[]),
      ])
      setItems(buildWallboardItems(tasks, jobs, socialMessages))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : t('common.error'))
    } finally {
      if (!silent) setLoading(false)
    }
  }, [t, trustedNetwork, loadGrid, page, pageSize, filters, sortKey, sortDir, statFilter])

  useEffect(() => {
    void loadBoard()
    const intervalId = window.setInterval(() => void loadBoard(true), refreshIntervalMs)
    return () => window.clearInterval(intervalId)
  }, [loadBoard, refreshIntervalMs])

  // Saat her saniye ilerlesin (card 676).
  useEffect(() => {
    const clockId = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(clockId)
  }, [])

  useEffect(() => {
    const syncFullscreenState = () => setIsFullscreen(Boolean(document.fullscreenElement))
    syncFullscreenState()
    document.addEventListener('fullscreenchange', syncFullscreenState)
    return () => document.removeEventListener('fullscreenchange', syncFullscreenState)
  }, [])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
        return
      }

      await (wallboardRef.current ?? document.documentElement).requestFullscreen()
    } catch {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
  }, [])

  // Her vatandaş talebi birim dışından geldiği için Birim Dışı sayısına dahil edilir (card #1503).
  const summary = useMemo(() => serverPaged ? {
    total: serverChipCounts?.total ?? 0,
    internal: serverChipCounts?.internal ?? 0,
    external: serverChipCounts?.external ?? 0,
    overdue: serverChipCounts?.overdue ?? 0,
  } : {
    total: items.length,
    internal: items.filter(item => item.source === 'internal').length,
    external: items.filter(item => item.source === 'external' || item.source === 'citizen').length,
    overdue: items.filter(isOverdueItem).length,
  }, [items, serverPaged, serverChipCounts])

  // Reset to first page whenever filters or the stat filter change
  useEffect(() => { setPage(1) }, [filters, statFilter])

  const filteredItems = useMemo(() => {
    if (serverPaged) return items
    const sorted = sortItems(items)
    const byStat = sorted.filter(item => {
      if (statFilter === 'internal') return item.source === 'internal'
      if (statFilter === 'external') return item.source === 'external' || item.source === 'citizen'
      if (statFilter === 'overdue') return isOverdueItem(item)
      return true
    })
    return byStat.filter(item =>
      matchesFilters(item, (key, row) => {
        if (key === 'createdAtUtc') return formatDate(row.createdAtUtc, locale)
        if (key === 'dueDateUtc') return formatDate(row.dueDateUtc, locale)
        if (key === 'priority') return row.priority ? getPriorityLabel(t, row.priority) : ''
        return String((row as unknown as Record<string, unknown>)[key] ?? '')
      })
    )
  }, [items, sortItems, matchesFilters, locale, t, statFilter, serverPaged])

  const pagedItems = useMemo(
    () => serverPaged ? filteredItems : filteredItems.slice((page - 1) * pageSize, page * pageSize),
    [filteredItems, page, pageSize, serverPaged],
  )

  return (
    <main ref={wallboardRef} className="wallboard-page">
      {/* Ana sayfadaki gibi en sol en üst köşeye hizalı Atatürk görseli (card 674). */}
      <img
        src="/header-ataturk.png"
        alt={t('wallboard.ataturkAlt', 'Atatürk')}
        className="pointer-events-none absolute left-0 top-0 z-10 h-16 w-auto select-none opacity-80"
      />
      <header className="wallboard-hero">
        <div className="wallboard-brand">
          <button
            type="button"
            className="wallboard-icon wallboard-fullscreen-button"
            onClick={() => void toggleFullscreen()}
            aria-pressed={isFullscreen}
            aria-label={isFullscreen ? t('wallboard.exitFullscreen', 'Tam ekrandan çık') : t('wallboard.enterFullscreen', 'Tam ekran yap')}
            title={isFullscreen ? t('wallboard.exitFullscreen', 'Tam ekrandan çık') : t('wallboard.enterFullscreen', 'Tam ekran yap')}
          >
            <span className="wallboard-fullscreen-icon" aria-hidden="true">
              <Monitor className="size-7 wallboard-fullscreen-monitor" />
              <ArrowUp className={`size-3.5 wallboard-fullscreen-arrow ${isFullscreen ? 'is-fullscreen' : ''}`} />
            </span>
          </button>
          <div>
            <div className="wallboard-kicker-row">
              <Button type="button" size="sm" variant="secondary" onClick={() => navigate('/dashboard')} className="wallboard-back-button gap-1">
                <ArrowLeft className="size-3" />
                {t('common.back', 'Geri')}
              </Button>
              <div className="wallboard-kicker">{t('wallboard.kicker', 'Canlı Ekran')}</div>
            </div>
            <h1>{t('wallboard.title', 'Bekleyen Görevler')}</h1>
            <p>{t('wallboard.subtitle', 'Birim İçi ve Birim Dışı gelen yönetici onaylı tüm görevler')}</p>
          </div>
        </div>
        <div className="wallboard-actions">
          <div className="wallboard-clock">
            {/* Takvim ikonuyla tarih + her saniye ilerleyen canlı saat (card 675/676). */}
            <CalendarDays className="size-5" />
            <span>{formatClockDate(now, locale)}</span>
            <Clock3 className="size-5" />
            <span>{formatTime(now, locale)}</span>
          </div>
          <div className="wallboard-refresh-control">
            <span>{t('wallboard.refreshInterval', 'Otomatik yenile')}</span>
            <SingleSelectDropdown
              className="wallboard-refresh-dropdown"
              options={refreshOptions}
              value={String(refreshIntervalMs)}
              onChange={value => setRefreshIntervalMs(Number(value))}
              placeholder={t('wallboard.refreshInterval', 'Otomatik yenile')}
            />
          </div>
          <Button type="button" onClick={() => void loadBoard()} className="gap-2">
            <RefreshCw className="size-4" />
            {t('common.refresh', 'Yenile')}
          </Button>
          <Button type="button" variant="destructive" onClick={() => navigate('/')} className="gap-2">
            <LogOut className="size-4" />
            {t('common.close', 'Kapat')}
          </Button>
        </div>
      </header>

      <section className="wallboard-stats" aria-label={t('wallboard.summary', 'Özet')}>
        <button type="button" className={`stat-total${summary.total === 0 ? ' is-zero' : ''}${statFilter === 'total' ? ' active' : ''}`} aria-pressed={statFilter === 'total'} onClick={() => setStatFilter('total')}>
          <span>{summary.total}</span><p>{t('wallboard.totalWaiting', 'Toplam Bekleyen (Birim İçi + Birim Dışı)')}</p>
        </button>
        <button type="button" className={`stat-internal${summary.internal === 0 ? ' is-zero' : ''}${statFilter === 'internal' ? ' active' : ''}`} aria-pressed={statFilter === 'internal'} onClick={() => setStatFilter('internal')}>
          <span>{summary.internal}</span><p>{t('wallboard.internal', 'Birim İçi')}</p>
        </button>
        <button type="button" className={`stat-external${summary.external === 0 ? ' is-zero' : ''}${statFilter === 'external' ? ' active' : ''}`} aria-pressed={statFilter === 'external'} onClick={() => setStatFilter('external')}>
          <span>{summary.external}</span><p>{t('wallboard.external', 'Birim Dışı')}</p>
        </button>
        <button type="button" className={`stat-overdue${summary.overdue === 0 ? ' is-zero' : ''}${statFilter === 'overdue' ? ' active' : ''}`} aria-pressed={statFilter === 'overdue'} onClick={() => setStatFilter('overdue')}>
          <span>{summary.overdue}</span><p>{t('wallboard.overdue', 'Geciken Görevler')}</p>
        </button>
      </section>

      {error ? (
        <div className="wallboard-error">
          <AlertTriangle className="size-5" />
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="wallboard-loading">{t('common.loading')}</div>
      ) : items.length === 0 ? (
        <div className="wallboard-empty">{t('wallboard.empty', 'Bekleyen iş bulunmuyor.')}</div>
      ) : (
        <section className="wallboard-table-shell" aria-label={t('wallboard.title', 'Bekleyen Görevler')}>
          <div className="wallboard-table-scroll">
            <table className="wallboard-table">
              <thead>
                <tr>
                  <th className="wallboard-number-col">{t('wallboard.columns.number', 'Sıra')}</th>
                  <FilterableTh filterKey="requestNo" filterValue={filters['requestNo']} onFilter={setFilter} sortKey="requestNo" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>{t('wallboard.columns.requestNo', 'Talep No')}</FilterableTh>
                  <FilterableTh filterKey="taskNumber" filterValue={filters['taskNumber']} onFilter={setFilter} sortKey="taskNumber" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>{t('wallboard.columns.taskNo', 'Görev No')}</FilterableTh>
                  <FilterableTh filterKey="createdAtUtc" filterValue={filters['createdAtUtc']} onFilter={setFilter} sortKey="createdAtUtc" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>{t('wallboard.columns.taskDate', 'Görev Tarihi')}</FilterableTh>
                  <FilterableTh filterKey="requestLocation" filterValue={filters['requestLocation']} onFilter={setFilter} sortKey="requestLocation" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>
                    <span className="inline-flex flex-col leading-tight">
                      <span>{t('wallboard.columns.requestLocation', 'Görevin Talep Yeri')}</span>
                      <span>{t('wallboard.columns.creator', 'Oluşturan')}</span>
                    </span>
                  </FilterableTh>
                  <FilterableTh filterKey="title" filterValue={filters['title']} onFilter={setFilter} sortKey="title" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>{t('wallboard.columns.title', 'Başlık')}</FilterableTh>
                  <FilterableTh filterKey="taskOwner" filterValue={filters['taskOwner']} onFilter={setFilter} sortKey="taskOwner" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>{t('wallboard.columns.owner', 'Görev Sahibi')}</FilterableTh>
                  <FilterableTh filterKey="dueDateUtc" filterValue={filters['dueDateUtc']} onFilter={setFilter} sortKey="dueDateUtc" currentSortKey={sortKey} sortDir={sortDir} onSort={toggleSort}>{t('wallboard.columns.dueDate', 'Son Tarih')}</FilterableTh>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((item, index) => {
                  const dueTone = getDueTone(item.dueDateUtc)
                  const reporterNumberClass = item.isReporterRequest && hasConcreteNumberDisplay(item.taskNumber ?? '')
                    ? reporterGridValueClass(true)
                    : ''
                  return (
                    <tr key={item.id} className={`wallboard-row ${item.source}`}>
                      <td className="wallboard-number-cell">{(page - 1) * pageSize + index + 1}</td>
                      <td>
                        <div className={`inline-flex items-center justify-center gap-1.5 ${item.isReporterRequest && hasConcreteNumberDisplay(item.requestNo ?? '') ? reporterGridValueClass(true) : ''}`}>
                          {item.sourceChannel ? <ChannelIcon channel={item.sourceChannel} className="size-4 shrink-0" /> : null}
                          <span>{item.requestNo ?? '—'}</span>
                        </div>
                      </td>
                      <td>
                        <div className={reporterNumberClass}>{item.taskNumber ?? '—'}</div>
                        {item.priority && shouldShowGridPrioritySubline(item.priority) ? (
                          <div className={`wallboard-priority-text ${getPriorityColorClass(item.priority)}`}>Öncelik:{getPriorityLabel(t, item.priority)}</div>
                        ) : null}
                      </td>
                      <td>
                        <span className={`wallboard-cell-icon ${item.isReporterRequest && item.createdAtUtc ? 'text-orange-500 font-semibold' : ''}`}>
                          <CalendarClock className={`size-4 ${item.isReporterRequest && item.createdAtUtc ? 'text-orange-400' : ''}`} />
                          {formatDate(item.createdAtUtc, locale)}
                        </span>
                      </td>
                      <td>
                        <ReporterDepartmentName
                          name={item.requestLocation}
                          isReporter={item.isReporterRequest}
                          className={item.isReporterRequest ? 'wallboard-request-location--reporter' : 'wallboard-request-location'}
                        />
                        <div className={`wallboard-creator-line wallboard-creator-line--task-meta ${item.isReporterRequest ? 'wallboard-creator-line--reporter' : ''}`}>
                          <span>{item.requestCreator ?? '—'}</span>
                        </div>
                      </td>
                      <td><div className={`wallboard-row-title ${item.isReporterRequest ? 'wallboard-row-title--reporter' : ''}`}>{item.title}</div></td>
                      <td className={`wallboard-task-owner ${item.isReporterRequest ? 'wallboard-task-owner--reporter' : ''}`}>{item.taskOwner ?? '—'}</td>
                      <td>
                        <span className={`wallboard-cell-icon ${dueTone === 'danger' ? 'danger' : dueTone === 'warning' ? 'warning' : ''}${item.isReporterRequest && item.dueDateUtc && dueTone === 'normal' ? ' text-orange-500 font-semibold' : ''}`}>
                          <CalendarClock className={`size-4${item.isReporterRequest && item.dueDateUtc && dueTone === 'normal' ? ' text-orange-400' : ''}`} />
                          {formatDate(item.dueDateUtc, locale)}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <TablePagination
            totalCount={serverPaged ? (serverTotalCount ?? 0) : filteredItems.length}
            pageSize={pageSize}
            currentPage={page}
            onPageSizeChange={size => { setPageSize(size); setPage(1) }}
            onPageChange={setPage}
          />
        </section>
      )}
      <AppFooter />
    </main>
  )
}
