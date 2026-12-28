import { Bell, CheckCheck, Search, Trash2, X } from 'lucide-react'
import { useState, useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { api } from '../../api/client'
import { getActiveDepartmentId } from '../../api/http'
import { invalidateNotifications } from '../../api/cacheInvalidation'
import { queryKeys } from '../../api/queryKeys'
import type { AppNotification, JobDetail, TaskDetail } from '../../types/platform'
import type { NotificationPayload } from '../../hooks/useSignalR'
import { useSignalR } from '../../hooks/useSignalR'
import { getLocale } from '../../utils/localization'
import { formatBadgeCount } from '../../utils/formatScopeChipBadgeCount'
import { useAuth } from '../../context/AuthContext'
import { useTrustedNetwork } from '../../hooks/useTrustedNetwork'
import { TablePagination } from '../ui/table-pagination'
import { DateTimePicker } from '../ui/date-time-picker'
import { ConfirmDialog, type ConfirmDialogState } from '../ui/confirm-dialog'
import { RichTextContent } from '../ui/RichTextContent'
import { GridExtraTimeMarkers } from '../ui/extra-time-markers'
import { NotificationPreviewList } from '../notifications/NotificationPreviewList'
import {
  OPEN_NOTIFICATIONS_MODAL_EVENT,
  formatNotifDate,
  localizeNotificationText,
  parseNotificationDetailTarget,
  withNotificationTitlePeriod,
} from '../../utils/notificationShared'

type NotifFilter = 'all' | 'unread'
// scope: bildirim başkasına atanmış bir görevle ilgiliyse (ör. yöneticinin, personelinin ek süre
// talebini incelemesi) "department" — Birimdeki Görevler başlığıyla açılmalı; kendi görevi ise
// "mine" — Görevlerim başlığıyla (card #1394).
export type NotificationDetailTarget = { kind: 'task' | 'job'; id: string; scope?: 'mine' | 'department' }

interface NotificationBellProps {
  onOpenDetail?: (target: NotificationDetailTarget) => void
}

function hasExtraTimeMarker(source: Pick<TaskDetail, 'hasPendingExtraTimeRequest' | 'lastExtraTimeRequestDecision'> | Pick<TaskDetail, 'hasPendingExtraTimeRequest' | 'lastExtraTimeRequestDecision'>[]): boolean {
  const items = Array.isArray(source) ? source : [source]
  return items.some(item => item.hasPendingExtraTimeRequest || item.lastExtraTimeRequestDecision)
}

interface NotificationEntityDetailModalProps {
  detail: { kind: 'task' | 'job'; data: TaskDetail | JobDetail } | null
  loading: boolean
  error: string | null
  locale: string
  onClose: () => void
}

function NotificationEntityDetailModal({ detail, loading, error, locale, onClose }: NotificationEntityDetailModalProps) {
  const { t } = useTranslation()
  if (!loading && !detail && !error) return null

  const isTask = detail?.kind === 'task'
  const data = detail?.data
  const fields: Array<[string, ReactNode]> = isTask && data
    ? [
        ['Görev Başlığı', (data as TaskDetail).title],
        ['Durum', (data as TaskDetail).currentStatus],
        ['Öncelik', (data as TaskDetail).priority],
        ['Atanan', (data as TaskDetail).assignedUserDisplayName ?? (data as TaskDetail).assignedDepartmentName ?? '—'],
        ['Son Tarih', (data as TaskDetail).dueDateUtc ? formatNotifDate((data as TaskDetail).dueDateUtc, locale) : '—'],
        ...(hasExtraTimeMarker(data as TaskDetail)
          ? [[
              'Ek Süre',
              <GridExtraTimeMarkers
                key="task-extra-time"
                hasPending={(data as TaskDetail).hasPendingExtraTimeRequest}
                lastDecision={(data as TaskDetail).lastExtraTimeRequestDecision}
              />,
            ] as [string, ReactNode]]
          : []),
      ]
    : data
      ? [
          ['Talep Başlığı', (data as JobDetail).title],
          ['Durum', (data as JobDetail).status],
          ['Öncelik', (data as JobDetail).priority],
          ['Talep Sahibi Birim', (data as JobDetail).ownerDepartmentName ?? '—'],
          ['Son Tarih', (data as JobDetail).dueDateUtc ? formatNotifDate((data as JobDetail).dueDateUtc, locale) : '—'],
          ...(hasExtraTimeMarker((data as JobDetail).tasks)
            ? [[
                'Ek Süre',
                <GridExtraTimeMarkers
                  key="job-extra-time"
                  hasPending={(data as JobDetail).tasks.some(task => task.hasPendingExtraTimeRequest)}
                  lastDecision={(data as JobDetail).tasks.find(task => task.lastExtraTimeRequestDecision)?.lastExtraTimeRequestDecision ?? null}
                />,
              ] as [string, ReactNode]]
            : []),
        ]
      : []
  const description = data ? (data as TaskDetail | JobDetail).description : ''

  return createPortal(
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
      <section className="detail-modal-shell flex max-h-[min(85dvh,42rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={event => event.stopPropagation()}>
        <header className="detail-modal-header-mobile detail-modal-header-mobile--actions-grid flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
          <div className="detail-modal-header-title min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{t('notifications.bell', 'Bildirimler')}</p>
            <h2 className="text-base font-extrabold text-slate-900">{isTask ? t('tasks.detail.title', 'Görev Detayları') : t('jobs.detail.title', 'Talep Detayları')}</h2>
          </div>
          <div className="detail-modal-header-actions detail-modal-header-actions--mobile-grid flex shrink-0 items-center gap-2">
            <button type="button" disabled={loading} onClick={onClose} className="detail-modal-header-close flex size-9 items-center justify-center rounded-full bg-transparent text-slate-400 shadow-none transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50" aria-label={t('common.close', 'Kapat')}>
              <X className="size-5" />
            </button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-5">
          {loading && <p className="py-12 text-center text-sm text-slate-400">{t('common.loading', 'Yükleniyor...')}</p>}
          {error && <p className="alert alert-error text-sm">{error}</p>}
          {data && <>
            <dl className="grid gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2">
              {fields.map(([label, value]) => <div key={label} className="bg-white px-4 py-3"><dt className="text-xs font-semibold text-slate-500">{label}</dt><dd className="mt-0.5 break-words text-sm font-semibold text-slate-800">{value}</dd></div>)}
            </dl>
            <section className="mt-4"><h3 className="text-sm font-bold text-slate-700">{t('common.description', 'Açıklama')}</h3><RichTextContent value={description} className="mt-1 text-sm text-slate-600" /></section>
          </>}
        </div>
      </section>
    </div>,
    document.body,
  )
}

export function NotificationBell({ onOpenDetail }: NotificationBellProps) {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const locale = getLocale(i18n.language)
  const queryClient = useQueryClient()
  const [isOpen, setIsOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filter, setFilter] = useState<NotifFilter>('all')
  const [modalFilter, setModalFilter] = useState<NotifFilter>('all')
  const [modalSearchText, setModalSearchText] = useState('')
  const [modalDateFrom, setModalDateFrom] = useState('')
  const [modalDateTo, setModalDateTo] = useState('')
  const [modalPage, setModalPage] = useState(1)
  const [modalPageSize, setModalPageSize] = useState(5)
  const [toasts, setToasts] = useState<NotificationPayload[]>([])
  const [viewedNotificationIds, setViewedNotificationIds] = useState<Set<string>>(() => new Set())
  const [isMarkingAllRead, setIsMarkingAllRead] = useState(false)
  const [isDeletingAll, setIsDeletingAll] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null)
  const [notificationDetail] = useState<{ kind: 'task' | 'job'; data: TaskDetail | JobDetail } | null>(null)
  const [notificationDetailLoading] = useState(false)
  const [notificationDetailError] = useState<string | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const markingNotificationIdsRef = useRef<Set<string>>(new Set())
  // Çok birimli müdür: bildirimler aktif birime göre (card #6a6bafb7).
  const [activeDeptId, setActiveDeptId] = useState(() => getActiveDepartmentId(user?.userId))
  useEffect(() => {
    const handler = () => {
      setActiveDeptId(getActiveDepartmentId(user?.userId))
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all })
    }
    window.addEventListener('activeDepartmentChanged', handler)
    return () => window.removeEventListener('activeDepartmentChanged', handler)
  }, [queryClient, user?.userId])

  const unreadQuery = useQuery({
    queryKey: queryKeys.notifications.unreadCount(activeDeptId),
    queryFn: () => api.getUnreadNotificationCount(),
    enabled: Boolean(user?.userId),
    refetchInterval: 30000,
    refetchOnMount: 'always',
  })

  const trustedNetwork = useTrustedNetwork()
  const serverPaged = trustedNetwork === false
  const notifQuery = useQuery({
    queryKey: queryKeys.notifications.list(activeDeptId),
    queryFn: () => api.getNotifications(),
    enabled: Boolean(user?.userId),
    staleTime: 60_000,
    refetchInterval: 60_000,
    refetchOnMount: 'always',
  })
  const modalNotifQuery = useQuery({
    queryKey: [...queryKeys.notifications.list(activeDeptId), 'modal', modalPage, modalPageSize, modalFilter, modalSearchText, modalDateFrom, modalDateTo],
    queryFn: () => api.getNotificationsGrid({
      page: modalPage,
      pageSize: modalPageSize,
      search: modalSearchText,
      from: modalDateFrom,
      to: modalDateTo,
      view: modalFilter === 'unread' ? 'unread' : 'all',
      sortKey: 'sentAtUtc',
      sortDir: 'desc',
    }),
    enabled: Boolean(user?.userId) && isModalOpen && serverPaged,
  })

  const notifications = notifQuery.data ?? []
  const apiUnreadCount = unreadQuery.data ?? 0
  const listUnreadCount = useMemo(
    () => notifications.filter(notification => !notification.isRead && !viewedNotificationIds.has(notification.notificationId)).length,
    [notifications, viewedNotificationIds],
  )
  const unreadCount = notifQuery.data != null ? Math.max(apiUnreadCount, listUnreadCount) : apiUnreadCount
  const displayNotifications = notifications.map(notification => ({
    ...notification,
    title: withNotificationTitlePeriod(localizeNotificationText(notification.title)),
    message: localizeNotificationText(notification.message),
    isRead: notification.isRead || viewedNotificationIds.has(notification.notificationId),
  }))

  const filteredDropdown = filter === 'unread' ? displayNotifications.filter(n => !n.isRead) : displayNotifications
  const modalSearchQuery = modalSearchText.trim().toLocaleLowerCase('tr')
  const modalSource = serverPaged
    ? (modalNotifQuery.data?.items ?? []).map(notification => ({
      ...notification,
      title: withNotificationTitlePeriod(localizeNotificationText(notification.title)),
      message: localizeNotificationText(notification.message),
      isRead: notification.isRead || viewedNotificationIds.has(notification.notificationId),
    }))
    : displayNotifications
  const filteredModal = serverPaged
    ? modalSource
    : (modalFilter === 'unread' ? modalSource.filter(n => !n.isRead) : modalSource)
    .filter(notification => {
      // Tarih aralığı filtresi — Talepler bannerındaki ile aynı mantık (gün bazında karşılaştırma).
      if (modalDateFrom || modalDateTo) {
        const day = notification.sentAtUtc?.slice(0, 10)
        if (!day) return false
        if (modalDateFrom && day < modalDateFrom.slice(0, 10)) return false
        if (modalDateTo && day > modalDateTo.slice(0, 10)) return false
      }
      if (!modalSearchQuery) return true
      return [
        notification.title,
        notification.message,
      ].some(value => value.toLocaleLowerCase('tr').includes(modalSearchQuery))
    })
  const pagedModal = serverPaged ? filteredModal : filteredModal.slice((modalPage - 1) * modalPageSize, modalPage * modalPageSize)
  const modalTotalCount = serverPaged ? (modalNotifQuery.data?.totalCount ?? 0) : filteredModal.length
  const previewItems = filteredDropdown.slice(0, 5)

  const resetModalPage = () => setModalPage(1)
  const handleModalFilterChange = (value: NotifFilter) => {
    setModalFilter(value)
    resetModalPage()
  }
  const handleModalSearchChange = (value: string) => {
    setModalSearchText(value)
    resetModalPage()
  }
  const handleModalDateFromChange = (value: string) => {
    setModalDateFrom(value)
    resetModalPage()
  }
  const handleModalDateToChange = (value: string) => {
    setModalDateTo(value)
    resetModalPage()
  }
  const handleModalPageSizeChange = (value: number) => {
    setModalPageSize(value)
    resetModalPage()
  }

  const handleNotification = useCallback(
    (payload: NotificationPayload) => {
      const localizedPayload = {
        ...payload,
        title: withNotificationTitlePeriod(localizeNotificationText(payload.title)),
        message: localizeNotificationText(payload.message),
      }
      if (!payload.suppressToast) {
        setToasts(prev => [localizedPayload, ...prev].slice(0, 5))
        setTimeout(() => {
          setToasts(prev => prev.filter(t => t.notificationId !== payload.notificationId))
        }, 5000)
        if (Notification.permission === 'granted') {
          new Notification(localizedPayload.title, { body: localizedPayload.message, icon: '/favicon.ico' })
        }
      }
      // Sayfa yenilenmeden zil listesine düşsün (#6ab265c7). Invalidate tek başına
      // süren bir liste sorgusunun eski yanıtıyla ezilebiliyor.
      if (payload.notificationId) {
        const incoming: AppNotification = {
          notificationId: payload.notificationId,
          taskId: null,
          userId: user?.userId ?? null,
          channel: 'InApp',
          deliveryStatus: 'Sent',
          title: localizedPayload.title,
          message: localizedPayload.message,
          isRead: false,
          actionUrl: payload.actionUrl ?? null,
          sentAtUtc: new Date().toISOString(),
        }
        const lists = queryClient.getQueriesData<AppNotification[]>({ queryKey: ['ccc', 'notifications', 'list'] })
        const alreadyPresent = lists.some(([, data]) => data?.some(item => item.notificationId === incoming.notificationId))
        if (!alreadyPresent) {
          queryClient.setQueriesData<AppNotification[]>({ queryKey: ['ccc', 'notifications', 'list'] }, current =>
            current ? [incoming, ...current] : current,
          )
          queryClient.setQueriesData<number>({ queryKey: ['ccc', 'notifications', 'unread-count'] }, current =>
            typeof current === 'number' ? current + 1 : current,
          )
        }
      }
      invalidateNotifications(queryClient)
    },
    [queryClient, setToasts, user?.userId],
  )

  useSignalR({ onNotification: handleNotification })

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  // Panel (açılır liste veya modal) açıldığında rozet sayısını tazele; kullanıcı tıklamadan önce
  // sayı güncel olur, böylece her tıklama görünür biçimde tam 1 azalır (card 633).
  useEffect(() => {
    if (isOpen || isModalOpen) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.unreadCount() })
    }
  }, [isOpen, isModalOpen, queryClient])

  useEffect(() => {
    if (!isOpen) return
    function handler(e: MouseEvent) {
      if (!dropdownRef.current) return
      if (dropdownRef.current.contains(e.target as Node)) return
      // Bildirimden açılan detay pop-up'ı açıkken listedeki açık durumu koru (card 651).
      if (document.querySelector('.detail-modal-shell')) return
      setIsOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [isOpen])

  const markRead = async (id: string) => {
    // Aynı bildirime ardışık tıklamalar, rozet sayısını birden fazla azaltmamalı.
    if (markingNotificationIdsRef.current.has(id)) return
    markingNotificationIdsRef.current.add(id)

    setViewedNotificationIds(prev => new Set(prev).add(id))
    queryClient.setQueryData<number>(
      queryKeys.notifications.unreadCount(activeDeptId),
      current => Math.max(0, (current ?? 0) - 1),
    )
    queryClient.setQueryData<AppNotification[]>(queryKeys.notifications.list(activeDeptId), current =>
      current?.map(notification => notification.notificationId === id ? { ...notification, isRead: true } : notification),
    )

    try {
      await api.markNotificationRead(id)
      invalidateNotifications(queryClient)
    } catch {
      // Kalıcılaştırma başarısız olduysa sunucudaki gerçek sayıyı yeniden al.
      setViewedNotificationIds(prev => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      invalidateNotifications(queryClient)
    } finally {
      markingNotificationIdsRef.current.delete(id)
    }
  }

  const markAllRead = async () => {
    if (isMarkingAllRead) return
    const unread = displayNotifications.filter(n => !n.isRead)
    if (unread.length === 0) return
    setIsMarkingAllRead(true)
    setViewedNotificationIds(prev => {
      const next = new Set(prev)
      unread.forEach(notification => next.add(notification.notificationId))
      return next
    })
    try {
      await api.markAllNotificationsRead()
      invalidateNotifications(queryClient)
    } finally {
      setIsMarkingAllRead(false)
    }
  }

  const deleteAllNotifications = async () => {
    if (isDeletingAll || displayNotifications.length === 0) return
    setIsDeletingAll(true)
    try {
      await api.deleteAllNotifications()
      invalidateNotifications(queryClient)
    } finally {
      setIsDeletingAll(false)
    }
  }

  const confirmDeleteAll = () => {
    setConfirmDialog({
      title: t('notifications.deleteAllTitle', 'Bildirimleri Sil'),
      titleCompact: true,
      titleDivider: true,
      message: t('notifications.deleteAllConfirm', 'Tüm bildirimleri silmek istediğinize emin misiniz?'),
      confirmLabel: t('common.yes', 'Evet'),
      cancelLabel: t('common.no', 'Hayır'),
      variant: 'success',
      onConfirm: () => { void deleteAllNotifications() },
    })
  }

  // Bildirim detayı, mevcut sayfayı değiştirmeden uygulama kabuğunda açılır.
  const handleOpenNotificationDetail = async (url: string, title?: string) => {
    const target = parseNotificationDetailTarget(url)
    setIsModalOpen(false)
    if (target.kind === 'unsupported' || !target.id) return

    // Ek süre talebi yöneticiye gider; eski audit-feed URL'leri /my-tasks yazmış olsa bile
    // Birimdeki Görevler popup'ı açılmalı (card #1394).
    const scope = target.kind === 'task' && /^Ek süre talebi$/i.test(title?.trim() ?? '')
      ? 'department'
      : target.scope

    onOpenDetail?.({ kind: target.kind, id: target.id, scope })
  }

  const openModal = () => {
    setIsOpen(false)
    setModalPage(1)
    setModalSearchText('')
    setModalDateFrom('')
    setModalDateTo('')
    setIsModalOpen(true)
  }

  useEffect(() => {
    const openFromDashboard = () => openModal()
    window.addEventListener(OPEN_NOTIFICATIONS_MODAL_EVENT, openFromDashboard)
    return () => window.removeEventListener(OPEN_NOTIFICATIONS_MODAL_EVENT, openFromDashboard)
  }, [])

  return (
    <>
      {/* Toasts */}
      <div className="fixed right-4 top-4 z-[200] flex flex-col gap-2">
        {toasts.map(toast => (
          <div
            key={toast.notificationId}
            className="w-80 rounded-xl border border-[var(--color-border)] bg-white px-4 py-3 shadow-lg"
          >
            <div className="text-sm font-bold text-slate-900">{toast.title}</div>
            <div className="mt-0.5 text-xs text-slate-500">{toast.message}</div>
          </div>
        ))}
      </div>

      {/* Bell button + dropdown */}
      <div className="relative overflow-visible" ref={dropdownRef}>
        <button
          type="button"
          className="relative flex size-9 items-center justify-center overflow-visible rounded-full border border-slate-200 bg-slate-50 text-slate-500 shadow-sm transition-colors hover:border-[color:var(--color-primary)]/40 hover:bg-[color:var(--color-primary)]/8 hover:text-[color:var(--color-primary)]"
          onClick={() => setIsOpen(prev => !prev)}
          aria-label={t('notifications.bell', 'Bildirimler')}
        >
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="notification-bell-badge">
              {formatBadgeCount(unreadCount)}
            </span>
          )}
        </button>

        {isOpen && (
          <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
            {/* Header */}
            <div className="border-b border-slate-100 px-4 py-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${filter === 'all' ? 'bg-[color:var(--color-primary)] text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                  >
                    {t('notifications.all', 'Tümü')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter('unread')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${filter === 'unread' ? 'bg-[color:var(--color-primary)] text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                  >
                    {t('notifications.unread', 'Okunmamış')}
                  </button>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {/* Kompakt tek satır "Tümünü Oku" butonu (card #1403 / #3109). */}
                  <button
                    type="button"
                    onClick={markAllRead}
                    disabled={isMarkingAllRead || unreadCount === 0}
                    className="inline-flex items-center gap-1 rounded-md border border-emerald-500 bg-white px-1.5 py-1 text-[0.62rem] font-semibold leading-none text-[color:var(--color-primary)] shadow-sm transition-colors hover:bg-[color:var(--color-primary)]/8 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <CheckCheck className="size-3 shrink-0" />
                    {t('notifications.markAllReadShort', 'Tümünü Oku')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="flex size-6 shrink-0 items-center justify-center rounded-full bg-transparent text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 active:scale-95"
                    aria-label={t('common.close', 'Kapat')}
                  >
                    <X className="size-3.5" strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            </div>

            {/* List */}
            <div className="max-h-72 overflow-y-auto">
              {notifQuery.isLoading ? (
                <div className="py-6 text-center text-xs text-slate-400">{t('common.loading', 'Yükleniyor...')}</div>
              ) : (
                <NotificationPreviewList items={previewItems} onMarkRead={markRead} onNavigate={handleOpenNotificationDetail} locale={locale} />
              )}
            </div>

            {/* Footer */}
            <button
              type="button"
              onClick={openModal}
              className="block w-full border-t border-slate-100 py-2.5 text-center text-xs font-bold text-[color:var(--color-primary)] transition-colors hover:bg-[color:var(--color-primary)]/6"
            >
              {t('notifications.seeAll', 'Tüm bildirimleri gör')} →
            </button>
          </div>
        )}
      </div>

      {/* Full modal — rendered via portal so it escapes zoom: 0.84 context */}
      {isModalOpen && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
          onClick={() => setIsModalOpen(false)}
          onKeyDown={e => { if (e.key === 'Escape') setIsModalOpen(false) }}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="notification-modal-shell flex w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="sticky-page-header notification-modal-header flex shrink-0 items-center gap-3 rounded-none border-0 px-6 shadow-none">
              <Bell className="size-5 shrink-0 text-white/80" />
              <h2 className="notification-modal-title min-w-0 shrink-0 text-sm font-semibold text-white">
                {t('notifications.modalTitle', 'Bildirimler')}
              </h2>
              {/* Talepler bannerındaki ile aynı: arama + başlangıç/bitiş tarihi seçicileri (card 508). */}
              <div className="notification-modal-filters ml-auto flex shrink-0 items-center justify-end gap-1.5">
                <div className="notification-modal-search scope-chip-search-wrap">
                  <Search className="scope-chip-search-icon size-3 shrink-0" aria-hidden="true" />
                  <input
                    type="text"
                    className="scope-chip-search-input"
                    placeholder={t('common.search', 'Ara...')}
                    value={modalSearchText}
                    onChange={event => handleModalSearchChange(event.target.value)}
                  />
                  {modalSearchText && (
                    <button
                      type="button"
                      onClick={() => handleModalSearchChange('')}
                      className="scope-chip-search-clear shrink-0 font-extrabold transition-colors"
                      aria-label={t('common.clear', 'Temizle')}
                    >
                      <X className="size-3.5" strokeWidth={3} />
                    </button>
                  )}
                </div>
                <div className="notification-modal-date-range scope-chip-date-range">
                  <DateTimePicker
                    value={modalDateFrom}
                    onChange={handleModalDateFromChange}
                    placeholder={t('notifications.modalStartDate', 'Başlama tarihi')}
                    className="notification-modal-date scope-chip-date"
                    forceDown
                    dateOnly
                    maxDateTime={modalDateTo || undefined}
                  />
                  <span className="scope-chip-date-separator" aria-hidden="true">-</span>
                  <DateTimePicker
                    value={modalDateTo}
                    onChange={handleModalDateToChange}
                    placeholder={t('filters.endDate', 'Bitiş tarihi')}
                    className="notification-modal-date scope-chip-date"
                    forceDown
                    dateOnly
                    minDateTime={modalDateFrom || undefined}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-transparent text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 active:scale-95"
                aria-label="Kapat"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Modal toolbar */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleModalFilterChange('all')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${modalFilter === 'all' ? 'bg-[color:var(--color-primary)] text-white' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  {t('notifications.all', 'Tümü')} ({notifications.length})
                </button>
                <button
                  type="button"
                  onClick={() => handleModalFilterChange('unread')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${modalFilter === 'unread' ? 'bg-[color:var(--color-primary)] text-white' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  {t('notifications.unread', 'Okunmamış')}
                  <span className="ml-1 text-amber-400">({unreadCount})</span>
                </button>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={confirmDeleteAll}
                  disabled={isDeletingAll || notifications.length === 0}
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-rose-200 px-2 text-[0.65rem] font-medium leading-none text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Trash2 className="size-3 shrink-0" />
                  {isDeletingAll ? t('common.loading', 'Yükleniyor...') : t('notifications.deleteAll', 'Tümünü sil')}
                </button>
                <button
                  type="button"
                  onClick={markAllRead}
                  disabled={isMarkingAllRead || unreadCount === 0}
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-emerald-200 px-2 text-[0.65rem] font-medium leading-none text-emerald-700 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <CheckCheck className="size-3 shrink-0" />
                  {isMarkingAllRead ? t('common.loading', 'Yükleniyor...') : t('notifications.markAllRead', 'Tümünü okundu yap')}
                </button>
              </div>
            </div>

            {/* Modal list */}
            <div className="flex-1 overflow-y-auto">
              {(serverPaged ? modalNotifQuery.isLoading : notifQuery.isLoading) ? (
                <div className="py-12 text-center text-sm text-slate-400">{t('common.loading', 'Yükleniyor...')}</div>
              ) : (
                <NotificationPreviewList items={pagedModal} onMarkRead={markRead} onNavigate={handleOpenNotificationDetail} locale={locale} indexOffset={(modalPage - 1) * modalPageSize} />
              )}
            </div>
            {!(serverPaged ? modalNotifQuery.isLoading : notifQuery.isLoading) && (
              <TablePagination
                className="shrink-0"
                totalCount={modalTotalCount}
                pageSize={modalPageSize}
                currentPage={modalPage}
                onPageSizeChange={handleModalPageSizeChange}
                onPageChange={setModalPage}
                pageSizeOptions={[5, 10, 25, 50]}
              />
            )}
          </div>
        </div>
      , document.body)}
      <NotificationEntityDetailModal
        detail={notificationDetail}
        loading={notificationDetailLoading}
        error={notificationDetailError}
        locale={locale}
        onClose={() => undefined}
      />
      <ConfirmDialog state={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </>
  )
}
