import { Fragment, useCallback, useMemo, useState, type ReactNode } from 'react'
import { useServerPagedGrid } from '../hooks/useServerPagedGrid'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { api } from '../api/client'
import { queryKeys } from '../api/queryKeys'
import { FilterableTh } from '../components/ui/FilterableTh'
import { ScopeChipDateRange } from '../components/ui/scope-chip-date-range'
import { StatusPill } from '../components/ui/status-pill'
import { TableEmptyStateRows } from '../components/ui/table-empty-state-rows'
import { TablePagination } from '../components/ui/table-pagination'
import { TruncatedText } from '../components/ui/TruncatedText'
import { DateTimeText } from '../components/ui/date-time-text'
import { useColumnFilters } from '../hooks/useColumnFilters'
import { useSortable } from '../hooks/useSortable'
import type { AuditLog, MailOutboundLogItem, SmsOutboundLogItem } from '../types/platform'
import { formatCitizenPhoneDisplay } from '../utils/citizenRequests'
import { formatAuditNotes, getAuditActionLabel, getLocale, getRoleLabel } from '../utils/localization'
import { looksLikePhone } from '../utils/phoneDisplay'
import type { RoutineTaskEditSnapshot } from '../utils/routineTaskEditHistory'
import { richTextToPlainText } from '../utils/richText'
import type { TFunction } from 'i18next'

/** Ayraç "—" yeşil (card #1809). */
function joinWithGreenDash(parts: string[]): ReactNode {
  if (parts.length === 0) return '—'
  return parts.map((part, index) => (
    <Fragment key={`${index}-${part.slice(0, 24)}`}>
      {index > 0 ? <span className="text-emerald-600"> — </span> : null}
      {part}
    </Fragment>
  ))
}

function formatRoutineEditSnapshot(source: string): string | null {
  const trimmed = source.trim()
  if (!trimmed.startsWith('{')) return null
  try {
    const snapshot = JSON.parse(trimmed) as RoutineTaskEditSnapshot
    const bits: string[] = []
    if (snapshot.title?.trim()) bits.push(`Başlık: ${snapshot.title.trim()}`)
    if (snapshot.priority?.trim()) bits.push(`Öncelik: ${snapshot.priority.trim()}`)
    if (snapshot.dueDateUtc) {
      bits.push(`Son tarih: ${new Date(snapshot.dueDateUtc).toLocaleString('tr-TR', {
        day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
      })}`)
    }
    const address = [snapshot.neighborhood, snapshot.street, snapshot.openAddress]
      .map(part => part?.trim())
      .filter(Boolean)
      .join(', ')
    if (address) bits.push(`Adres: ${address}`)
    const description = richTextToPlainText(snapshot.description ?? '').trim()
    if (description) {
      bits.push(`Açıklama: ${description.length > 120 ? `${description.slice(0, 117)}…` : description}`)
    }
    const attachmentNames = (snapshot.attachments ?? []).map(item => item.fileName).filter(Boolean)
    if (attachmentNames.length > 0) bits.push(`Ekler: ${attachmentNames.join(', ')}`)
    return bits.length > 0 ? bits.join('; ') : null
  } catch {
    return null
  }
}

/**
 * Detay sütunu, Bildirimler'deki gövdeyle AYNI kalıbı kurar (card #1713 reopen).
 * RoutineTaskEditSnapshot ham JSON göstermez (card #1806).
 */
function buildDetailParts(t: TFunction, log: AuditLog): string[] {
  if (log.entityType === 'ApplicationUser') {
    const parts: string[] = []
    const username = log.entityTitle?.trim()
      || log.details?.match(/User\s+'([^']+)'/)?.[1]
      || log.details?.match(/username=([^;\s]+)/i)?.[1]
    const roleCode = log.notes?.trim()
      || log.details?.match(/role=([A-Za-z]+)/)?.[1]
    if (username) parts.push(`${t('audit.userLabel', 'Kullanıcı')}: ${username}`)
    if (roleCode) parts.push(`${t('audit.roleLabel', 'Rol')}: ${getRoleLabel(t, roleCode)}`)
    return parts
  }

  if (log.entityType === 'Department') {
    const departmentLabel = t('audit.departmentLabel', 'Birim')
    const updatedMatch = log.details?.match(/Department\s+'([^']+)'\s+updated\s+to\s+'([^']+)'\.?/i)
    if (updatedMatch) {
      return [`${departmentLabel}: ${updatedMatch[1]} → ${updatedMatch[2]}`]
    }
    const departmentName = log.entityTitle?.trim()
      || log.details?.match(/Department\s+'([^']+)'/i)?.[1]
    if (departmentName) {
      return [`${departmentLabel}: ${departmentName}`]
    }
    const note = log.details ? formatAuditNotes(t, log.details) : null
    return note?.trim() ? [note.trim()] : []
  }

  if (log.entityType !== 'Job' && log.entityType !== 'WorkTask' && log.entityType !== 'Task') {
    const note = log.details ? formatAuditNotes(t, log.details) : null
    return note ? [note] : []
  }

  const source = log.notes?.trim() ? log.notes : (log.details ?? '')
  const parts: string[] = []
  const isDueDate = log.action === 'TaskDueDateUpdated' || log.action === 'JobDueDateUpdated'
  const isTransition = log.action === 'TaskStatusChanged' && (log.details ?? '').includes('->')
  const isRoutineEdit = log.action === 'RoutineTaskEditSnapshot'

  if (isRoutineEdit) {
    if (log.actorDisplayName) parts.push(log.actorDisplayName)
    if (log.entityNumber) parts.push(log.entityNumber)
    if (log.entityTitle) parts.push(log.entityTitle)
    const parsed = formatRoutineEditSnapshot(source)
    if (parsed) parts.push(parsed)
    return parts
  }

  if (isTransition || isDueDate) {
    if (log.entityNumber) parts.push(log.entityNumber)
    if (log.entityTitle) parts.push(log.entityTitle)
    const note = formatAuditNotes(t, isTransition ? (log.details ?? '') : source)
    if (note) parts.push(note)
  } else {
    if (log.actorDisplayName) parts.push(log.actorDisplayName)
    if (log.entityNumber) {
      parts.push(log.entityType === 'Job'
        ? `${t('audit.jobNumberPrefix', 'Talep No')}: ${log.entityNumber}`
        : log.entityNumber)
    }
    if (log.entityTitle) parts.push(log.entityTitle)
    const note = formatAuditNotes(t, source)
    if (note && !note.trim().startsWith('{')) parts.push(note)
  }

  return parts
}

function buildDetailText(t: TFunction, log: AuditLog): string {
  const parts = buildDetailParts(t, log)
  return parts.length > 0 ? parts.join(' — ') : '—'
}

type AuditLogScope = 'system' | 'job' | 'task' | 'citizenSms' | 'internalSms' | 'mailLog'

type AuditLogRow = AuditLog & {
  actionLabel: string
  detailText: string
  detailParts: string[]
  dateText: string
}

type SmsOutboundLogRow = SmsOutboundLogItem & {
  dateText: string
  kindLabel: string
  bodyPreview: string
  statusLabel: string
  detailText: string
  recipientPhoneDisplay: string
  recipientStaffName: string
  citizenDisplayName: string
}

type MailOutboundLogRow = MailOutboundLogItem & {
  dateText: string
  kindLabel: string
  bodyPreview: string
  statusLabel: string
  detailText: string
  recipientStaffName: string
}

function getSmsRecipientPhoneDisplay(item: SmsOutboundLogItem): string {
  const raw = item.recipientPhone?.trim()
  if (raw) {
    return looksLikePhone(raw) ? formatCitizenPhoneDisplay(raw) : raw
  }
  return item.recipientPhoneMasked
}

const INTERNAL_SMS_KINDS = new Set(['AfterHoursManager', 'AfterHoursStaff', 'OverdueManager', 'OverdueStaff'])

function readScope(value: string | null): AuditLogScope {
  if (value === 'job' || value === 'task' || value === 'citizen-sms' || value === 'internal-sms' || value === 'mail-log') {
    if (value === 'citizen-sms') return 'citizenSms'
    if (value === 'internal-sms') return 'internalSms'
    if (value === 'mail-log') return 'mailLog'
    return value
  }
  return 'system'
}

function isSmsScope(scope: AuditLogScope): boolean {
  return scope === 'citizenSms' || scope === 'internalSms'
}

function isMailScope(scope: AuditLogScope): boolean {
  return scope === 'mailLog'
}

function scopeToSearchParam(scope: AuditLogScope): string | null {
  if (scope === 'job' || scope === 'task') return scope
  if (scope === 'citizenSms') return 'citizen-sms'
  if (scope === 'internalSms') return 'internal-sms'
  if (scope === 'mailLog') return 'mail-log'
  return null
}

function resolveLogScope(entityType: string): AuditLogScope {
  if (entityType === 'Job') return 'job'
  if (entityType === 'WorkTask' || entityType === 'Task') return 'task'
  return 'system'
}

function getActionTone(action: string) {
  if (action.includes('Created') || action.includes('Approved') || action.includes('Completed')) {
    return 'success' as const
  }

  if (action.includes('Rejected') || action.includes('Deleted') || action.includes('Cancelled')) {
    return 'danger' as const
  }

  if (action.includes('Submitted')) {
    return 'warning' as const
  }

  return 'info' as const
}

export function AuditLogsPage() {
  const { t, i18n } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const activeScope = readScope(searchParams.get('scope'))
  const [pageSize, setPageSize] = useState(25)
  const [currentPage, setCurrentPage] = useState(1)
  const [searchText, setSearchText] = useState('')
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo, setFilterTo] = useState('')
  const { trustedNetwork, serverPaged, serverTotalCount, loadGrid } = useServerPagedGrid()
  const { sortKey, sortDir, toggleSort, sortItems } = useSortable()
  const { filters, setFilter, matchesFilters } = useColumnFilters()

  const smsQueryParams = useMemo(() => {
    const params: { fromUtc?: string; toUtc?: string; kind?: string } = {}
    if (filterFrom) params.fromUtc = new Date(`${filterFrom}T00:00:00`).toISOString()
    if (filterTo) params.toUtc = new Date(`${filterTo}T23:59:59.999`).toISOString()
    if (activeScope === 'citizenSms') params.kind = 'CitizenStatus'
    return params
  }, [activeScope, filterFrom, filterTo])

  const auditLogsQuery = useQuery({
    queryKey: [...queryKeys.auditLogs.list(), trustedNetwork, currentPage, pageSize, searchText, filterFrom, filterTo, filters, sortKey, sortDir, activeScope],
    queryFn: () => loadGrid(
      () => api.getAuditLogs(),
      grid => api.getAuditLogsGrid(grid),
      { page: currentPage, pageSize, search: searchText, filters, sortKey, sortDir, from: filterFrom, to: filterTo, view: activeScope },
    ),
    enabled: trustedNetwork !== null && !isSmsScope(activeScope) && !isMailScope(activeScope),
  })

  const smsOutboundLogsQuery = useQuery({
    queryKey: [...queryKeys.smsOutboundLogs.list(smsQueryParams), trustedNetwork, currentPage, pageSize, searchText, filters, sortKey, sortDir, activeScope],
    queryFn: () => api.getSmsOutboundLogs({
      ...smsQueryParams,
      grid: trustedNetwork === false
        ? { page: currentPage, pageSize, search: searchText, filters, sortKey, sortDir, view: activeScope }
        : undefined,
    }),
    enabled: trustedNetwork !== null && isSmsScope(activeScope),
  })

  const mailQueryParams = useMemo(() => {
    const params: { fromUtc?: string; toUtc?: string } = {}
    if (filterFrom) params.fromUtc = new Date(`${filterFrom}T00:00:00`).toISOString()
    if (filterTo) params.toUtc = new Date(`${filterTo}T23:59:59.999`).toISOString()
    return params
  }, [filterFrom, filterTo])

  const mailOutboundLogsQuery = useQuery({
    queryKey: [...queryKeys.mailOutboundLogs.list(mailQueryParams), trustedNetwork, currentPage, pageSize, searchText, filters, sortKey, sortDir],
    queryFn: () => api.getMailOutboundLogs({
      ...mailQueryParams,
      grid: trustedNetwork === false
        ? { page: currentPage, pageSize, search: searchText, filters, sortKey, sortDir }
        : undefined,
    }),
    enabled: trustedNetwork !== null && isMailScope(activeScope),
  })

  const activeQuery = isMailScope(activeScope)
    ? mailOutboundLogsQuery
    : isSmsScope(activeScope)
      ? smsOutboundLogsQuery
      : auditLogsQuery
  const error = activeQuery.error
    ? activeQuery.error instanceof Error ? activeQuery.error.message : t('common.error')
    : ''

  const locale = getLocale(i18n.language)

  const scopedRows = useMemo(() => {
    const logs = auditLogsQuery.data ?? []
    const rows: AuditLogRow[] = logs
      .filter(log => serverPaged || resolveLogScope(log.entityType) === activeScope)
      .map(log => ({
        ...log,
        actionLabel: getAuditActionLabel(t, log.action),
        detailParts: buildDetailParts(t, log),
        detailText: buildDetailText(t, log),
        dateText: new Date(log.eventTimeUtc).toLocaleString(locale),
      }))
    const searchNormalized = searchText.trim().toLocaleLowerCase('tr')
    const filtered = serverPaged ? rows : rows.filter(row => {
      if (filterFrom) {
        const fromMs = new Date(`${filterFrom}T00:00:00`).getTime()
        if (new Date(row.eventTimeUtc).getTime() < fromMs) return false
      }
      if (filterTo) {
        const toMs = new Date(`${filterTo}T23:59:59.999`).getTime()
        if (new Date(row.eventTimeUtc).getTime() > toMs) return false
      }
      if (searchNormalized) {
        const haystack = [
          row.detailText,
          row.actionLabel,
          row.auditLogId,
          row.actorDisplayName ?? '',
          row.entityNumber ?? '',
          row.entityTitle ?? '',
          row.dateText,
        ].join(' ').toLocaleLowerCase('tr')
        if (!haystack.includes(searchNormalized)) return false
      }
      return matchesFilters(row, (key, item) => {
        if (key === 'action') return item.actionLabel
        if (key === 'details') return item.detailText
        if (key === 'eventTimeUtc') return item.dateText
        if (key === 'auditLogId') return item.auditLogId
        return String((item as unknown as Record<string, unknown>)[key] ?? '')
      })
    })
    if (!sortKey) {
      return [...filtered].sort((a, b) => b.eventTimeUtc.localeCompare(a.eventTimeUtc))
    }
    return sortItems(filtered)
  }, [activeScope, auditLogsQuery.data, filterFrom, filterTo, locale, matchesFilters, searchText, sortItems, sortKey, t, serverPaged])

  const totalCount = serverPaged ? (serverTotalCount ?? 0) : scopedRows.length
  const safePage = Math.min(currentPage, Math.max(1, Math.ceil(totalCount / pageSize) || 1))
  const pagedRows = serverPaged ? scopedRows : scopedRows.slice((safePage - 1) * pageSize, safePage * pageSize)

  const scopeLabel = activeScope === 'job'
    ? t('audit.scopes.job')
    : activeScope === 'task'
      ? t('audit.scopes.task')
      : activeScope === 'citizenSms'
        ? t('audit.scopes.citizenSms', 'Vatandaşa Giden SMS')
        : activeScope === 'internalSms'
          ? t('audit.scopes.internalSms', 'Kurum İçi Giden SMS')
          : activeScope === 'mailLog'
            ? t('audit.scopes.mailLog', 'Mail Log')
            : t('audit.scopes.system')

  const setScope = (scope: AuditLogScope) => {
    const param = scopeToSearchParam(scope)
    setSearchParams(param ? { scope: param } : {}, { replace: true })
    setCurrentPage(1)
  }

  const getSmsKindLabel = useCallback((kind: string) => {
    if (kind === 'CitizenStatus') return t('audit.smsKinds.citizenStatus', 'Vatandaş durum')
    if (kind === 'AfterHoursManager') return t('audit.smsKinds.afterHoursManager', 'Mesai dışı')
    if (kind === 'AfterHoursStaff') return t('audit.smsKinds.afterHoursStaff', 'Mesai dışı')
    if (kind === 'OverdueManager') return t('audit.smsKinds.overdueManager', 'Geciken')
    if (kind === 'OverdueStaff') return t('audit.smsKinds.overdueStaff', 'Geciken')
    if (kind === 'Test') return t('audit.smsKinds.test', 'Test')
    return kind
  }, [t])

  const getMailKindLabel = useCallback((kind: string) => {
    if (kind === 'Incoming') return t('audit.mailKinds.incoming', 'Gelen talep')
    if (kind === 'Assignment') return t('audit.mailKinds.assignment', 'Görev atama')
    if (kind === 'OverdueJob') return t('audit.mailKinds.overdueJob', 'Geciken talep')
    if (kind === 'OverdueTask') return t('audit.mailKinds.overdueTask', 'Geciken görev')
    if (kind === 'Test') return t('audit.mailKinds.test', 'Test')
    return kind
  }, [t])

  const smsRows = useMemo(() => {
    const items = (smsOutboundLogsQuery.data?.items ?? [])
      .filter(item => serverPaged || activeScope !== 'internalSms' || INTERNAL_SMS_KINDS.has(item.kind))
    const rows: SmsOutboundLogRow[] = items.map(item => {
      const bodyPreview = item.bodyPreview?.trim() || '—'
      const detailParts = [
        item.provider ? `${t('audit.smsProvider', 'Sağlayıcı')}: ${item.provider}` : null,
        item.providerCode ? `${t('audit.smsProviderCode', 'Kod')}: ${item.providerCode}` : null,
        item.providerMessage?.trim(),
        `${t('audit.smsLength', 'Uzunluk')}: ${item.textLength}`,
      ].filter((part): part is string => Boolean(part?.trim()))
      return {
        ...item,
        dateText: new Date(item.createdAtUtc).toLocaleString(locale),
        kindLabel: getSmsKindLabel(item.kind),
        bodyPreview,
        recipientPhoneDisplay: getSmsRecipientPhoneDisplay(item),
        recipientStaffName: item.recipientDisplayName?.trim() || '—',
        citizenDisplayName: item.citizenDisplayName?.trim() || '—',
        statusLabel: item.success
          ? t('audit.smsSuccess', 'Başarılı')
          : t('audit.smsFailure', 'Başarısız'),
        detailText: detailParts.join(' — '),
      }
    })
    const searchNormalized = searchText.trim().toLocaleLowerCase('tr')
    const filtered = serverPaged ? rows : rows.filter(row => {
      if (searchNormalized) {
        const haystack = [
          row.detailText,
          row.statusLabel,
          row.kindLabel,
          row.bodyPreview,
          row.recipientPhoneDisplay,
          row.recipientStaffName,
          row.citizenDisplayName,
          row.requestNumber ?? '',
          row.smsOutboundLogId,
          row.dateText,
        ].join(' ').toLocaleLowerCase('tr')
        if (!haystack.includes(searchNormalized)) return false
      }
      return matchesFilters(row, (key, item) => {
        if (key === 'createdAtUtc') return item.dateText
        if (key === 'recipientPhoneMasked') return item.recipientPhoneDisplay
        if (key === 'recipientDisplayName') return `${item.recipientStaffName} ${item.recipientPhoneDisplay}`
        if (key === 'citizenDisplayName') return item.citizenDisplayName
        if (key === 'requestNumber') return item.requestNumber ?? ''
        if (key === 'kindLabel') return item.kindLabel
        if (key === 'bodyPreview') return item.bodyPreview
        if (key === 'success') return item.statusLabel
        if (key === 'detailText') return item.detailText
        return String((item as unknown as Record<string, unknown>)[key] ?? '')
      })
    })
    if (!sortKey) {
      return [...filtered].sort((a, b) => b.createdAtUtc.localeCompare(a.createdAtUtc))
    }
    return sortItems(filtered)
  }, [activeScope, getSmsKindLabel, locale, matchesFilters, searchText, smsOutboundLogsQuery.data?.items, sortItems, sortKey, t, serverPaged])

  const smsTotalCount = serverPaged ? (smsOutboundLogsQuery.data?.totalMatching ?? smsRows.length) : smsRows.length
  const smsSafePage = Math.min(currentPage, Math.max(1, Math.ceil(smsTotalCount / pageSize) || 1))
  const pagedSmsRows = serverPaged ? smsRows : smsRows.slice((smsSafePage - 1) * pageSize, smsSafePage * pageSize)

  const mailRows = useMemo(() => {
    const items = mailOutboundLogsQuery.data?.items ?? []
    const rows: MailOutboundLogRow[] = items.map(item => {
      const bodyPreview = item.bodyPreview?.trim() || '—'
      const kindLabel = getMailKindLabel(item.kind)
      const statusLabel = item.success
        ? t('audit.smsSuccess', 'Başarılı')
        : t('audit.smsFailure', 'Başarısız')
      const detailParts = [
        `${t('audit.smsKind', 'Tür')}: ${kindLabel}`,
        item.errorMessage?.trim(),
        `${t('audit.smsLength', 'Uzunluk')}: ${item.textLength}`,
        item.subject?.trim() ? `${t('settings.mailNotification.mailSubject', 'Mail konusu')}: ${item.subject}` : null,
      ].filter((part): part is string => Boolean(part?.trim()))
      return {
        ...item,
        dateText: new Date(item.createdAtUtc).toLocaleString(locale),
        kindLabel,
        bodyPreview,
        recipientStaffName: item.recipientDisplayName?.trim() || '—',
        statusLabel,
        detailText: detailParts.join(' — '),
      }
    })
    const searchNormalized = searchText.trim().toLocaleLowerCase('tr')
    const filtered = serverPaged ? rows : rows.filter(row => {
      if (searchNormalized) {
        const haystack = [
          row.detailText,
          row.statusLabel,
          row.kindLabel,
          row.bodyPreview,
          row.recipientEmail,
          row.recipientStaffName,
          row.requestNumber ?? '',
          row.subject ?? '',
          row.statusLabel,
          row.mailOutboundLogId,
          row.dateText,
        ].join(' ').toLocaleLowerCase('tr')
        if (!haystack.includes(searchNormalized)) return false
      }
      return matchesFilters(row, (key, item) => {
        if (key === 'createdAtUtc') return item.dateText
        if (key === 'recipientDisplayName') return `${item.recipientStaffName} ${item.recipientEmail}`
        if (key === 'requestNumber') return item.requestNumber ?? ''
        if (key === 'bodyPreview') return item.bodyPreview
        if (key === 'success') return item.statusLabel
        if (key === 'detailText') return item.detailText
        return String((item as unknown as Record<string, unknown>)[key] ?? '')
      })
    })
    if (serverPaged || !sortKey) {
      return serverPaged ? filtered : [...filtered].sort((a, b) => b.createdAtUtc.localeCompare(a.createdAtUtc))
    }
    return sortItems(filtered)
  }, [getMailKindLabel, locale, mailOutboundLogsQuery.data?.items, matchesFilters, searchText, sortItems, sortKey, t, serverPaged])

  const mailTotalCount = serverPaged ? (mailOutboundLogsQuery.data?.totalMatching ?? mailRows.length) : mailRows.length
  const mailSafePage = Math.min(currentPage, Math.max(1, Math.ceil(mailTotalCount / pageSize) || 1))
  const pagedMailRows = serverPaged ? mailRows : mailRows.slice((mailSafePage - 1) * pageSize, mailSafePage * pageSize)

  const handleFilter = (key: string, value: string) => {
    setFilter(key, value)
    setCurrentPage(1)
  }

  const handleSort = (key: string) => {
    toggleSort(key)
    setCurrentPage(1)
  }

  const handlePageSizeChange = (size: number) => {
    setPageSize(size)
    setCurrentPage(1)
  }

  if (activeQuery.isLoading) {
    return <div className="loading">{t('common.loading')}</div>
  }

  return (
    <div className="page-stack desktop-page-shell">
      <section className="section-card p-0">
        <div className="sticky-page-header !rounded-b-none border-0 shadow-none">
          <div className="page-header-row">
            <div className="space-y-1">
              <div className="page-kicker">{scopeLabel}</div>
              <h1 className="page-title">{t('audit.title')}</h1>
              <p className="page-subtitle">{t('audit.subtitle')}</p>
            </div>
            <div className="ml-auto mt-auto flex shrink-0 flex-wrap items-end gap-3">
              <div className="scope-chips-filters">
                <ScopeChipDateRange
                  from={filterFrom}
                  to={filterTo}
                  onFromChange={value => { setFilterFrom(value); setCurrentPage(1) }}
                  onToChange={value => { setFilterTo(value); setCurrentPage(1) }}
                  forceDown
                />
              </div>
            </div>
          </div>
        </div>
        <div className="sticky top-0 z-[12] border-t border-slate-100 bg-white">
          <div className="tab-bar settings-tab-bar audit-log-tab-bar" role="tablist" aria-label={t('audit.title')}>
            <button
              type="button"
              role="tab"
              aria-selected={activeScope === 'system'}
              className={`tab-button ${activeScope === 'system' ? 'active' : ''}`}
              onClick={() => setScope('system')}
            >
              {t('audit.scopes.system')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeScope === 'job'}
              className={`tab-button ${activeScope === 'job' ? 'active' : ''}`}
              onClick={() => setScope('job')}
            >
              {t('audit.scopes.job')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeScope === 'task'}
              className={`tab-button ${activeScope === 'task' ? 'active' : ''}`}
              onClick={() => setScope('task')}
            >
              {t('audit.scopes.task')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeScope === 'citizenSms'}
              className={`tab-button ${activeScope === 'citizenSms' ? 'active' : ''}`}
              onClick={() => setScope('citizenSms')}
            >
              {t('audit.scopes.citizenSms', 'Vatandaşa Giden SMS')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeScope === 'internalSms'}
              className={`tab-button ${activeScope === 'internalSms' ? 'active' : ''}`}
              onClick={() => setScope('internalSms')}
            >
              {t('audit.scopes.internalSms', 'Kurum İçi Giden SMS')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeScope === 'mailLog'}
              className={`tab-button ${activeScope === 'mailLog' ? 'active' : ''}`}
              onClick={() => setScope('mailLog')}
            >
              {t('audit.scopes.mailLog', 'Mail Log')}
            </button>
          </div>
          <div className="border-t border-slate-100 bg-[var(--color-background)] px-4 py-2.5">
            <div className="relative w-[25%] min-w-[10rem] max-w-[20rem] shrink-0">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchText}
                onChange={event => { setSearchText(event.target.value); setCurrentPage(1) }}
                placeholder={t('common.search', 'Ara...')}
                aria-label={t('common.search', 'Ara...')}
                className="citizen-directory-search-input field-input w-full pl-8 text-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {error ? <div className="error">{t('common.error')}: {error}</div> : null}

      <section className="section-card desktop-page-fill">
        <div className="table-wrap desktop-panel-scroll">
          {isMailScope(activeScope) ? (
            <table className="data-table audit-logs-table">
              <thead>
                <tr>
                  <th className="w-12 text-center">{t('common.rowNo', 'Sıra')}</th>
                  <FilterableTh
                    filterKey="requestNumber"
                    filterValue={filters.requestNumber ?? ''}
                    onFilter={handleFilter}
                    sortKey="requestNumber"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    {t('audit.jobNumberPrefix', 'Talep No')}
                  </FilterableTh>
                  <FilterableTh
                    filterKey="createdAtUtc"
                    filterValue={filters.createdAtUtc ?? ''}
                    onFilter={handleFilter}
                    sortKey="createdAtUtc"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                    className="min-w-[9.5rem] whitespace-nowrap"
                  >
                    {t('audit.date')}
                  </FilterableTh>
                  <FilterableTh
                    filterKey="recipientDisplayName"
                    filterValue={filters.recipientDisplayName ?? ''}
                    onFilter={handleFilter}
                    sortKey="recipientDisplayName"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    <span className="flex flex-col leading-tight">
                      <span>{t('audit.smsStaffName', 'Personel Adı')}</span>
                      <span className="text-[0.7rem] font-medium leading-tight text-white">{t('users.emailGrid', 'e-Posta')}</span>
                    </span>
                  </FilterableTh>
                  <FilterableTh
                    filterKey="bodyPreview"
                    filterValue={filters.bodyPreview ?? ''}
                    onFilter={handleFilter}
                    sortKey="bodyPreview"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    {t('audit.mailBodyPreview', 'Mail İçeriği')}
                  </FilterableTh>
                  <FilterableTh
                    filterKey="success"
                    filterValue={filters.success ?? ''}
                    onFilter={handleFilter}
                    sortKey="statusLabel"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    {t('audit.action')}
                  </FilterableTh>
                  <FilterableTh
                    filterKey="detailText"
                    filterValue={filters.detailText ?? ''}
                    onFilter={handleFilter}
                    sortKey="detailText"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    {t('audit.detail')}
                  </FilterableTh>
                </tr>
              </thead>
              <tbody>
                {pagedMailRows.map((log, index) => (
                  <tr key={log.mailOutboundLogId}>
                    <td className="text-center text-xs font-bold text-slate-400 tabular-nums">{(mailSafePage - 1) * pageSize + index + 1}</td>
                    <td>{log.requestNumber?.trim() || '—'}</td>
                    <td className="audit-log-date whitespace-nowrap"><DateTimeText value={log.createdAtUtc} locale={locale} /></td>
                    <td>
                      <div className="grid gap-0.5">
                        <span>{log.recipientStaffName}</span>
                        <span className="font-mono text-[0.88rem] text-slate-500">{log.recipientEmail || '—'}</span>
                      </div>
                    </td>
                    <td className="max-w-[18rem] text-left text-sm text-slate-700">
                      <TruncatedText as="div" text={log.bodyPreview} className="cell-sms-body whitespace-pre-wrap break-words" />
                    </td>
                    <td>
                      <StatusPill tone={log.success ? 'success' : 'danger'}>{log.statusLabel}</StatusPill>
                    </td>
                    <td>
                      <div className="space-y-0.5">
                        <div className="text-sm font-semibold text-slate-600">
                          {t('audit.logId', 'Log ID')}: <span className="font-mono text-base font-bold text-slate-800" title={log.mailOutboundLogId}>{log.mailOutboundLogId.slice(0, 8)}</span>
                        </div>
                        <div>{log.detailText || '—'}</div>
                      </div>
                    </td>
                  </tr>
                ))}
                {mailRows.length === 0 ? (
                  <TableEmptyStateRows columnCount={7} message={t('audit.empty')} />
                ) : null}
              </tbody>
            </table>
          ) : isSmsScope(activeScope) ? (
            <table className="data-table audit-logs-table">
              <thead>
                <tr>
                  <th className="w-12 text-center">{t('common.rowNo', 'Sıra')}</th>
                  <FilterableTh
                    filterKey="requestNumber"
                    filterValue={filters.requestNumber ?? ''}
                    onFilter={handleFilter}
                    sortKey="requestNumber"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    {t('audit.jobNumberPrefix', 'Talep No')}
                  </FilterableTh>
                  {activeScope === 'citizenSms' ? (
                    <FilterableTh
                      filterKey="citizenDisplayName"
                      filterValue={filters.citizenDisplayName ?? ''}
                      onFilter={handleFilter}
                      sortKey="citizenDisplayName"
                      currentSortKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    >
                      {t('audit.citizenName', 'Vatandaş Adı')}
                    </FilterableTh>
                  ) : (
                    <FilterableTh
                      filterKey="recipientDisplayName"
                      filterValue={filters.recipientDisplayName ?? ''}
                      onFilter={handleFilter}
                      sortKey="recipientDisplayName"
                      currentSortKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    >
                      <span className="flex flex-col leading-tight">
                        <span>{t('audit.smsStaffName', 'Personel Adı')}</span>
                        <span className="text-[0.7rem] font-medium leading-tight text-white">{t('audit.smsPhoneNo', 'Telefon No')}</span>
                      </span>
                    </FilterableTh>
                  )}
                  {activeScope === 'citizenSms' ? (
                    <FilterableTh
                      filterKey="createdAtUtc"
                      filterValue={filters.createdAtUtc ?? ''}
                      onFilter={handleFilter}
                      sortKey="createdAtUtc"
                      currentSortKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                      className="min-w-[9.5rem] whitespace-nowrap"
                    >
                      {t('audit.date')}
                    </FilterableTh>
                  ) : null}
                  {activeScope === 'citizenSms' ? (
                    <FilterableTh
                      filterKey="recipientPhoneMasked"
                      filterValue={filters.recipientPhoneMasked ?? ''}
                      onFilter={handleFilter}
                      sortKey="recipientPhoneMasked"
                      currentSortKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    >
                      {t('audit.smsPhoneNo', 'Telefon No')}
                    </FilterableTh>
                  ) : null}
                  {activeScope === 'internalSms' ? (
                    <FilterableTh
                      filterKey="createdAtUtc"
                      filterValue={filters.createdAtUtc ?? ''}
                      onFilter={handleFilter}
                      sortKey="createdAtUtc"
                      currentSortKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    >
                      {t('audit.date')}
                    </FilterableTh>
                  ) : null}
                  <FilterableTh
                    filterKey="kindLabel"
                    filterValue={filters.kindLabel ?? ''}
                    onFilter={handleFilter}
                    sortKey="kindLabel"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    {t('audit.smsKind', 'Tür')}
                  </FilterableTh>
                  <FilterableTh
                    filterKey="bodyPreview"
                    filterValue={filters.bodyPreview ?? ''}
                    onFilter={handleFilter}
                    sortKey="bodyPreview"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    {t('audit.smsBodyPreview', 'Mesaj İçeriği')}
                  </FilterableTh>
                  <FilterableTh
                    filterKey="success"
                    filterValue={filters.success ?? ''}
                    onFilter={handleFilter}
                    sortKey="statusLabel"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    {t('audit.action')}
                  </FilterableTh>
                  <FilterableTh
                    filterKey="detailText"
                    filterValue={filters.detailText ?? ''}
                    onFilter={handleFilter}
                    sortKey="detailText"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    {t('audit.detail')}
                  </FilterableTh>
                </tr>
              </thead>
              <tbody>
                {pagedSmsRows.map((log, index) => (
                  <tr key={log.smsOutboundLogId}>
                    <td className="text-center text-xs font-bold text-slate-400 tabular-nums">{(smsSafePage - 1) * pageSize + index + 1}</td>
                    <td>{log.requestNumber?.trim() || '—'}</td>
                    {activeScope === 'citizenSms' ? (
                      <td>{log.citizenDisplayName}</td>
                    ) : (
                      <td>
                        <div className="grid gap-0.5">
                          <span>{log.recipientStaffName}</span>
                          <span className="font-mono text-[0.88rem] text-slate-500">{log.recipientPhoneDisplay || '—'}</span>
                        </div>
                      </td>
                    )}
                    {activeScope === 'citizenSms' ? <td className="audit-log-date whitespace-nowrap"><DateTimeText value={log.createdAtUtc} locale={locale} /></td> : null}
                    {activeScope === 'citizenSms' ? (
                      <td className="font-mono text-sm text-slate-700">{log.recipientPhoneDisplay}</td>
                    ) : null}
                    {activeScope === 'internalSms' ? <td className="audit-log-date whitespace-nowrap"><DateTimeText value={log.createdAtUtc} locale={locale} /></td> : null}
                    <td>{log.kindLabel}</td>
                    <td className="max-w-[18rem] text-left text-sm text-slate-700">
                      <TruncatedText as="div" text={log.bodyPreview} className="cell-sms-body break-words" />
                    </td>
                    <td>
                      <StatusPill tone={log.success ? 'success' : 'danger'}>{log.statusLabel}</StatusPill>
                    </td>
                    <td>
                      <div className="space-y-0.5">
                        <div className="text-sm font-semibold text-slate-600">
                          {t('audit.logId', 'Log ID')}: <span className="font-mono text-base font-bold text-slate-800" title={log.smsOutboundLogId}>{log.smsOutboundLogId.slice(0, 8)}</span>
                        </div>
                        <div>{log.detailText || '—'}</div>
                      </div>
                    </td>
                  </tr>
                ))}
                {smsRows.length === 0 ? (
                  <TableEmptyStateRows columnCount={activeScope === 'internalSms' ? 8 : 9} message={t('audit.empty')} />
                ) : null}
              </tbody>
            </table>
          ) : (
            <table className="data-table audit-logs-table">
              <thead>
                <tr>
                  <th className="w-12 text-center">{t('common.rowNo', 'Sıra')}</th>
                  {activeScope === 'job' || activeScope === 'task' ? (
                    <>
                      <FilterableTh
                        filterKey="entityNumber"
                        filterValue={filters.entityNumber ?? ''}
                        onFilter={handleFilter}
                        sortKey="entityNumber"
                        currentSortKey={sortKey}
                        sortDir={sortDir}
                        onSort={handleSort}
                      >
                        {activeScope === 'job'
                          ? t('audit.jobNumberPrefix', 'Talep No')
                          : t('audit.taskNumber', 'Görev No')}
                      </FilterableTh>
                      <FilterableTh
                        filterKey="entityTitle"
                        filterValue={filters.entityTitle ?? ''}
                        onFilter={handleFilter}
                        sortKey="entityTitle"
                        currentSortKey={sortKey}
                        sortDir={sortDir}
                        onSort={handleSort}
                      >
                        {t('audit.entityTitle', 'Başlık')}
                      </FilterableTh>
                    </>
                  ) : null}
                  <FilterableTh
                    filterKey="eventTimeUtc"
                    filterValue={filters.eventTimeUtc ?? ''}
                    onFilter={handleFilter}
                    sortKey="eventTimeUtc"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    {t('audit.date')}
                  </FilterableTh>
                  <FilterableTh
                    filterKey="action"
                    filterValue={filters.action ?? ''}
                    onFilter={handleFilter}
                    sortKey="actionLabel"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    {t('audit.action')}
                  </FilterableTh>
                  <FilterableTh
                    filterKey="details"
                    filterValue={filters.details ?? ''}
                    onFilter={handleFilter}
                    sortKey="detailText"
                    currentSortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                  >
                    {t('audit.detail')}
                  </FilterableTh>
                </tr>
              </thead>
              <tbody>
                {pagedRows.map((log, index) => (
                  <tr key={log.auditLogId}>
                    <td className="text-center text-xs font-bold text-slate-400 tabular-nums">{(safePage - 1) * pageSize + index + 1}</td>
                    {activeScope === 'job' || activeScope === 'task' ? (
                      <>
                        <td>{log.entityNumber?.trim() || '—'}</td>
                        <td>{log.entityTitle?.trim() || '—'}</td>
                      </>
                    ) : null}
                    <td className="audit-log-date whitespace-nowrap"><DateTimeText value={log.eventTimeUtc} locale={locale} /></td>
                    <td>
                      <StatusPill tone={getActionTone(log.action)}>{log.actionLabel}</StatusPill>
                    </td>
                    <td>
                      <div className="space-y-0.5">
                        <div className="text-sm font-semibold text-slate-600">
                          {t('audit.logId', 'Log ID')}: <span className="font-mono text-base font-bold text-slate-800" title={log.auditLogId}>{log.auditLogId.slice(0, 8)}</span>
                        </div>
                        <div>{joinWithGreenDash(log.detailParts)}</div>
                      </div>
                    </td>
                  </tr>
                ))}
                {pagedRows.length === 0 ? (
                  <TableEmptyStateRows columnCount={activeScope === 'job' || activeScope === 'task' ? 6 : 4} message={t('audit.empty')} />
                ) : null}
              </tbody>
            </table>
          )}
        </div>
        <TablePagination
          totalCount={isMailScope(activeScope) ? mailTotalCount : isSmsScope(activeScope) ? smsTotalCount : totalCount}
          pageSize={pageSize}
          currentPage={isMailScope(activeScope) ? mailSafePage : isSmsScope(activeScope) ? smsSafePage : safePage}
          onPageSizeChange={handlePageSizeChange}
          onPageChange={setCurrentPage}
        />
      </section>
    </div>
  )
}
