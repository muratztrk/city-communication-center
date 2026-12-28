import { ArrowUpRight, BookOpen, Building, Check, ChevronDown, ChevronLeft, ChevronRight, CircleDot, CircleHelp, ClipboardList, ClipboardPlus, ClipboardCheck, CheckCircle2, Clock3, Contact, FolderKanban, Home, Inbox, KeyRound, LayoutDashboard, ListChecks, LogOut, Mail, MapPin, Menu, MessageSquareText, MonitorUp, MessageSquareMore, Phone, ScrollText, Send, Settings2, SquareKanban, Undo2, Users, Workflow, X, XCircle } from 'lucide-react'
import { AppFooter } from '../components/layout/AppFooter'
import { ScrollFab } from '../components/layout/ScrollFab'
import { WhatsAppNotificationFab } from '../components/layout/WhatsAppNotificationFab'
import { WhatsAppDepartmentReviewFab } from '../components/layout/WhatsAppDepartmentReviewFab'
import { InternalMessagesFab } from '../components/layout/InternalMessagesFab'
import { ChangePasswordModal } from '../components/system/ChangePasswordModal'
import { SessionIdleWarning } from '../components/ui/session-idle-warning'
import { SessionSupersededWarning } from '../components/ui/session-superseded-warning'
import { Toast } from '../components/ui/toast'
import { PAGE_TOAST_EVENT, type PageToastDetail } from '../components/ui/pageToast'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type TouchEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MunicipalitySeal } from '../components/branding/MunicipalitySeal'
import { ExtensionSearchBar } from '../components/layout/ExtensionSearchBar'
import { GlobalSearchBar } from '../components/layout/GlobalSearchBar'
import { NotificationBell, type NotificationDetailTarget } from '../components/layout/NotificationBell'
import { OPEN_NOTIFICATION_DETAIL_EVENT, parseNotificationDetailTarget } from '../utils/notificationShared'
import { TasksPage } from '../pages/TasksPage'
import { JobsPage } from '../pages/JobsPage'
import { PageLoadingFallback } from '../components/layout/PageLoadingFallback'
import { SidebarNav, type SidebarNavItem, type SidebarNavLinkItem } from '../components/layout/SidebarNav'
import { Button } from '../components/ui/button'
import { USER_GUIDE_URL } from '../config/externalLinks'
import { useAuth } from '../context/AuthContext'
import { useTenantTheme } from '../context/ThemeContext'
import { api } from '../api/client'
import { resolveTrustedNetwork } from '../api/gridPaging'
import { queryKeys } from '../api/queryKeys'
import {
  clearUsePrimaryDepartmentOnLoad,
  getActiveDepartmentId,
  setActiveDepartmentId,
  shouldUsePrimaryDepartmentOnLoad,
} from '../api/http'
import { refreshRolePageAccessFromServer } from '../api/auth'
import { canAnyRoleAccessPage, canAccessCitizenLicensedRoute, canUserAccessPage, getEffectiveUserRoles, ROLE_PAGE_ACCESS_EVENT, type PageAccessKey } from '../lib/rolePageAccess'
import { isCitizenOnlyLicense, isModuleUsable, LICENSE_MODULES_EVENT } from '../lib/licenseModules'
import type { DepartmentSummary } from '../types/platform'
import { getRoleLabel } from '../utils/localization'
import { sortUserDepartments } from '../utils/departmentAccess'
import { useDataTableOverflowTooltips } from '../hooks/useDataTableOverflowTooltips'
import { useIncomingPendingApprovalCount } from '../hooks/useIncomingPendingApprovalCount'
import { useNavBadgeCountSound } from '../hooks/useNavBadgeCountSound'
import { useWhatsAppInboundMessageSound } from '../hooks/useWhatsAppInboundMessageSound'
import { useWhatsAppTabUnreadBadge } from '../hooks/useWhatsAppTabUnreadBadge'
import { isWaitingForConversationResponse } from '../utils/whatsappConversationTicket'

declare const __APP_VERSION__: string
const SUPPORT_EMAIL = 'destek@lumespec.com'

const userGuideLinkClassName =
  'flex size-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500 shadow-sm transition-colors hover:border-[color:var(--color-primary)]/40 hover:bg-[color:var(--color-primary)]/8 hover:text-[color:var(--color-primary)]'

function UserGuideLink({ className = userGuideLinkClassName }: { className?: string }) {
  const { t } = useTranslation()
  return (
    <a
      href={USER_GUIDE_URL}
      target="_blank"
      rel="noopener noreferrer"
      title={t('shell.userGuide')}
      aria-label={t('shell.userGuide')}
      className={className}
    >
      <BookOpen className="size-4" />
    </a>
  )
}

function useResponsiveZoom() {
  const compute = useCallback(() => {
    const viewportWidth = window.visualViewport?.width ?? window.innerWidth
    if (viewportWidth < 1024) return { sidebar: 1, content: 1 }
    const rawFrameWidth = Math.max(window.outerWidth || 0, window.innerWidth)
    const screenWidth = window.screen?.availWidth || window.screen?.width || 0
    // Browser zoom-out inflates CSS pixel width (for example 15.6" screens can look
    // like 1920px+ at 80%-90%). Cap by physical screen width when available so the
    // app does not jump into a large-monitor scale while the user changes browser zoom.
    const frameWidth = screenWidth > 0 && rawFrameWidth > screenWidth
      ? screenWidth
      : rawFrameWidth
    // Pencere/çözünürlük küçülünce sol menü ve içerik anlık biraz küçülsün; 1920
    // ekranda %70 kilit başlıkları sabit bırakıyordu (#3471).
    const w = frameWidth
    if (w >= 2560) return { sidebar: 0.92, content: 0.79 }
    const t = Math.min(1, Math.max(0, (w - 1280) / (1920 - 1280)))
    return {
      sidebar: 0.78 + 0.22 * t,
      content: 0.76 + 0.14 * t,
    }
  }, [])
  const [zoom, setZoom] = useState(compute)
  useEffect(() => {
    const onResize = () => setZoom(compute())
    window.addEventListener('resize', onResize)
    window.visualViewport?.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      window.visualViewport?.removeEventListener('resize', onResize)
    }
  }, [compute])
  // Body'ye portal edilen popup'lar içerik shell'inin `zoom`'unu almaz (scale 1.0). Aynı rem
  // değerleri orada daha büyük görünür; popup grid'i sayfa grid'iyle aynı görsel ölçüde tutmak
  // isteyen kurallar bu değişkenle çarpar (#6a6cffd1).
  useEffect(() => {
    document.documentElement.style.setProperty('--app-content-zoom', String(zoom.content))
    document.documentElement.style.setProperty('--sidebar-zoom', String(zoom.sidebar))
  }, [zoom.content, zoom.sidebar])
  return zoom
}

export function AppShell() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const { appearance } = useTenantTheme()
  const zoom = useResponsiveZoom()
  useDataTableOverflowTooltips()
  const [accessVersion, setAccessVersion] = useState(0)
  const [activeDepartmentVersion, setActiveDepartmentVersion] = useState(0)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const openLumespecSupport = () => navigate('/lumespec-support')
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const [mobileNavDragX, setMobileNavDragX] = useState(0)
  const [mobileNavDragging, setMobileNavDragging] = useState(false)
  const mobileNavSwipeStartRef = useRef<{ x: number; y: number } | null>(null)
  const mobileNavSwipeAxisRef = useRef<'undecided' | 'x' | 'y'>('undecided')
  const mobileNavCloseTimerRef = useRef<number | null>(null)
  const mobileNavOpenFrameRef = useRef<number | null>(null)
  const mobileNavDragXRef = useRef(0)

  const finishCloseMobileNav = useCallback(() => {
    if (mobileNavCloseTimerRef.current != null) {
      window.clearTimeout(mobileNavCloseTimerRef.current)
      mobileNavCloseTimerRef.current = null
    }
    setIsMobileNavOpen(false)
    mobileNavDragXRef.current = 0
    setMobileNavDragX(0)
    setMobileNavDragging(false)
  }, [])

  const closeMobileNav = useCallback(() => {
    if (mobileNavOpenFrameRef.current != null) {
      window.cancelAnimationFrame(mobileNavOpenFrameRef.current)
      mobileNavOpenFrameRef.current = null
    }
    setMobileNavDragging(false)
    mobileNavDragXRef.current = -320
    setMobileNavDragX(-320)
    if (mobileNavCloseTimerRef.current != null) {
      window.clearTimeout(mobileNavCloseTimerRef.current)
    }
    mobileNavCloseTimerRef.current = window.setTimeout(finishCloseMobileNav, 240)
  }, [finishCloseMobileNav])

  const openMobileNav = useCallback(() => {
    if (mobileNavCloseTimerRef.current != null) {
      window.clearTimeout(mobileNavCloseTimerRef.current)
      mobileNavCloseTimerRef.current = null
    }
    if (mobileNavOpenFrameRef.current != null) {
      window.cancelAnimationFrame(mobileNavOpenFrameRef.current)
      mobileNavOpenFrameRef.current = null
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      mobileNavDragXRef.current = 0
      setMobileNavDragX(0)
      setMobileNavDragging(false)
      setIsMobileNavOpen(true)
      return
    }
    mobileNavDragXRef.current = -320
    setMobileNavDragX(-320)
    setMobileNavDragging(true)
    setIsMobileNavOpen(true)
    mobileNavOpenFrameRef.current = window.requestAnimationFrame(() => {
      setMobileNavDragging(false)
      mobileNavOpenFrameRef.current = window.requestAnimationFrame(() => {
        mobileNavOpenFrameRef.current = null
        mobileNavDragXRef.current = 0
        setMobileNavDragX(0)
      })
    })
  }, [])

  const onMobileNavTouchStart = useCallback((event: TouchEvent) => {
    const touch = event.changedTouches[0]
    if (!touch) return
    if (mobileNavCloseTimerRef.current != null) {
      window.clearTimeout(mobileNavCloseTimerRef.current)
      mobileNavCloseTimerRef.current = null
    }
    mobileNavSwipeStartRef.current = { x: touch.clientX, y: touch.clientY }
    mobileNavSwipeAxisRef.current = 'undecided'
    setMobileNavDragging(true)
  }, [])

  const onMobileNavTouchMove = useCallback((event: TouchEvent) => {
    const start = mobileNavSwipeStartRef.current
    const touch = event.changedTouches[0]
    if (!start || !touch) return
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (mobileNavSwipeAxisRef.current === 'undecided') {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
      mobileNavSwipeAxisRef.current = Math.abs(dx) > Math.abs(dy) * 1.1 ? 'x' : 'y'
    }
    if (mobileNavSwipeAxisRef.current !== 'x') return
    const offset = Math.min(0, dx)
    mobileNavDragXRef.current = offset
    setMobileNavDragX(offset)
  }, [])

  const onMobileNavTouchEnd = useCallback(() => {
    const start = mobileNavSwipeStartRef.current
    mobileNavSwipeStartRef.current = null
    const axis = mobileNavSwipeAxisRef.current
    mobileNavSwipeAxisRef.current = 'undecided'
    setMobileNavDragging(false)
    if (!start || axis !== 'x') {
      mobileNavDragXRef.current = 0
      setMobileNavDragX(0)
      return
    }
    const dx = mobileNavDragXRef.current
    if (dx < -64) {
      closeMobileNav()
      return
    }
    mobileNavDragXRef.current = 0
    setMobileNavDragX(0)
  }, [closeMobileNav])

  useEffect(() => () => {
    if (mobileNavCloseTimerRef.current != null) {
      window.clearTimeout(mobileNavCloseTimerRef.current)
    }
    if (mobileNavOpenFrameRef.current != null) {
      window.cancelAnimationFrame(mobileNavOpenFrameRef.current)
    }
  }, [])

  const [activeDeptId, setActiveDeptId] = useState<string | null>(() => getActiveDepartmentId(user?.userId))
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false)
  const [notificationDetailTarget, setNotificationDetailTarget] = useState<NotificationDetailTarget | null>(null)
  const [pageToast, setPageToast] = useState<PageToastDetail | null>(null)
  const userMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onPageToast = (event: Event) => {
      const detail = (event as CustomEvent<PageToastDetail>).detail
      if (!detail?.message) return
      setPageToast({ message: detail.message, type: detail.type ?? 'success' })
    }
    window.addEventListener(PAGE_TOAST_EVENT, onPageToast)
    return () => window.removeEventListener(PAGE_TOAST_EVENT, onPageToast)
  }, [])

  const userDepartmentsQuery = useQuery({
    queryKey: queryKeys.departments.me(user?.userId),
    queryFn: () => api.getMyDepartments(),
    enabled: !!user?.userId,
  })
  const userDepartments = useMemo(
    () => sortUserDepartments(userDepartmentsQuery.data ?? []),
    [userDepartmentsQuery.data],
  )

  useEffect(() => {
    if (!user?.userId || !userDepartmentsQuery.data) return

    const currentDeptId = getActiveDepartmentId(user.userId)
    const primary = userDepartments.find(d => d.isPrimary) ?? userDepartments[0] ?? null
    const forcePrimary = shouldUsePrimaryDepartmentOnLoad()

    if (forcePrimary && primary) {
      clearUsePrimaryDepartmentOnLoad()
      setActiveDepartmentId(primary.departmentId, true, user.userId)
      const frame = window.requestAnimationFrame(() => setActiveDeptId(primary.departmentId))
      return () => window.cancelAnimationFrame(frame)
    }

    if (userDepartments.length > 0 && (!currentDeptId || !userDepartments.some(d => d.departmentId === currentDeptId))) {
      if (!primary) return
      setActiveDepartmentId(primary.departmentId, true, user.userId)
      const frame = window.requestAnimationFrame(() => setActiveDeptId(primary.departmentId))
      return () => window.cancelAnimationFrame(frame)
    }

    const frame = window.requestAnimationFrame(() => setActiveDeptId(currentDeptId))
    return () => window.cancelAnimationFrame(frame)
  }, [user?.userId, userDepartments, userDepartmentsQuery.data])

  useEffect(() => {
    const handler = () => setActiveDeptId(getActiveDepartmentId(user?.userId))
    window.addEventListener('activeDepartmentChanged', handler)
    return () => window.removeEventListener('activeDepartmentChanged', handler)
  }, [user?.userId])

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ url: string; title?: string }>).detail
      if (!detail?.url) return
      const target = parseNotificationDetailTarget(detail.url)
      if (target.kind === 'unsupported' || !target.id) return
      const scope = target.kind === 'task' && /^Ek süre talebi$/i.test(detail.title?.trim() ?? '')
        ? 'department'
        : target.scope
      setNotificationDetailTarget({ kind: target.kind, id: target.id, scope })
    }
    window.addEventListener(OPEN_NOTIFICATION_DETAIL_EVENT, handler)
    return () => window.removeEventListener(OPEN_NOTIFICATION_DETAIL_EVENT, handler)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleDeptSelect = (dept: DepartmentSummary) => {
    setActiveDepartmentId(dept.departmentId, false, user?.userId) // also fires activeDepartmentChanged → setActiveDepartmentVersion
    setActiveDeptId(dept.departmentId)
    setActiveDepartmentVersion(v => v + 1)   // direct increment ensures Outlet remounts and data re-fetches
    setIsUserMenuOpen(false)
  }

  useEffect(() => {
    const updateAccess = () => setAccessVersion(version => version + 1)
    window.addEventListener('storage', updateAccess)
    window.addEventListener(ROLE_PAGE_ACCESS_EVENT, updateAccess)
    window.addEventListener(LICENSE_MODULES_EVENT, updateAccess)
    return () => {
      window.removeEventListener('storage', updateAccess)
      window.removeEventListener(ROLE_PAGE_ACCESS_EVENT, updateAccess)
      window.removeEventListener(LICENSE_MODULES_EVENT, updateAccess)
    }
  }, [])

  // Rol matrisi admin tarafından güncellendiğinde açık oturumlarda menüyü yenile.
  useEffect(() => {
    if (!user?.userId) return

    const syncAccess = () => {
      void refreshRolePageAccessFromServer().then(ok => {
        if (ok) setAccessVersion(version => version + 1)
      })
    }

    syncAccess()
    window.addEventListener('focus', syncAccess)
    return () => window.removeEventListener('focus', syncAccess)
  }, [user?.userId])

  useEffect(() => {
    const updateActiveDepartment = () => setActiveDepartmentVersion(version => version + 1)
    window.addEventListener('activeDepartmentChanged', updateActiveDepartment)
    return () => window.removeEventListener('activeDepartmentChanged', updateActiveDepartment)
  }, [])

  const institutionName = user?.tenantName || 'Tire Belediyesi'
  const municipalityName = institutionName.replace(/\s+Belediyesi?$/i, '').trim()
  const logoUrl = appearance.logoUrl?.trim() || null
  const userDisplayName = user?.displayName || '-'
  const userRoleLabel = getRoleLabel(t, user?.role ?? '')
  // Yerel (Manual) kullanıcılar parolasını değiştirebilir; LDAP kullanıcıları dizinde yönetilir.
  const isLocalUser = (user?.userSource ?? '').toLowerCase() === 'manual'
  const canOpenUserMenu = userDepartments.length > 1 || isLocalUser
  const userInitials = userDisplayName
    .trim()
    .split(/\s+/)
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  type NavLinkConfig = SidebarNavLinkItem & { pageKey?: PageAccessKey; requiredRole?: string }

  type NavLinkConfigEx = NavLinkConfig & { separatorAfter?: boolean; separatorAfterCount?: number; separatorBefore?: boolean; children?: NavLinkConfig[]; iconImageSrc?: string; multilineLabel?: boolean; labelLines?: string[]; badgeCount?: number; iconClassName?: string }

  const canSeeCitizenMessageApproval = useMemo(
    () => canAnyRoleAccessPage(getEffectiveUserRoles(user), 'citizenMessageApproval'),
    [user, accessVersion],
  )

  const canSeeSmsDeliveryApproval = useMemo(
    () => canAnyRoleAccessPage(getEffectiveUserRoles(user), 'smsDeliveryApproval'),
    [user, accessVersion],
  )
  const canSeeEdevletReplyApproval = useMemo(
    () => canAnyRoleAccessPage(getEffectiveUserRoles(user), 'edevletReplyApproval'),
    [user, accessVersion],
  )

  const edevletChannelQuery = useQuery({
    queryKey: queryKeys.edevlet.channelActive(),
    queryFn: () => api.getEDevletChannelActive(),
    enabled: Boolean(user?.userId),
    staleTime: 60_000,
  })
  const edevletChannelActive = edevletChannelQuery.data?.active === true
  const edevletPendingCountQuery = useQuery({
    queryKey: queryKeys.edevlet.pendingCount(),
    queryFn: async () => (await api.getEDevletBasvurular('PendingReview')).length,
    enabled: Boolean(user?.userId) && edevletChannelActive,
    refetchInterval: 60_000,
    staleTime: 30_000,
  })

  const pendingCitizenMessageApprovalQuery = useQuery({
    queryKey: queryKeys.citizenMessageApprovals.pendingCount(),
    queryFn: async () => {
      const rows = await api.getCitizenMessageApprovals('to-send', 'whatsapp')
      return rows.length
    },
    enabled: Boolean(user?.userId) && canSeeCitizenMessageApproval,
    refetchInterval: 60_000,
    staleTime: 30_000,
  })

  const pendingCitizenMessageApprovalCount = pendingCitizenMessageApprovalQuery.data ?? 0

  const pendingSmsDeliveryApprovalQuery = useQuery({
    queryKey: queryKeys.citizenMessageApprovals.pendingSmsCount(),
    queryFn: async () => {
      const rows = await api.getCitizenMessageApprovals('to-send', 'phone')
      return rows.length
    },
    enabled: Boolean(user?.userId) && canSeeSmsDeliveryApproval,
    refetchInterval: 60_000,
    staleTime: 30_000,
  })

  const pendingSmsDeliveryApprovalCount = pendingSmsDeliveryApprovalQuery.data ?? 0

  const pendingEdevletReplyApprovalQuery = useQuery({
    queryKey: queryKeys.citizenMessageApprovals.pendingEdevletCount(),
    queryFn: async () => {
      const rows = await api.getCitizenMessageApprovals('to-send', 'edevlet')
      return rows.length
    },
    enabled: Boolean(user?.userId) && canSeeEdevletReplyApproval && edevletChannelActive,
    refetchInterval: 60_000,
    staleTime: 30_000,
  })
  const pendingEdevletReplyApprovalCount = pendingEdevletReplyApprovalQuery.data ?? 0

  const canSeeReturnedCitizenRequests = useMemo(
    () => user?.role === 'Operator'
      && canAnyRoleAccessPage(getEffectiveUserRoles(user), 'returnedCitizenRequests'),
    [user, accessVersion],
  )

  const returnedCitizenRequestsCountQuery = useQuery({
    queryKey: queryKeys.jobs.list('returned-to-operator'),
    queryFn: async () => {
      const rows = await api.getJobs('returned-to-operator')
      return rows.length
    },
    enabled: Boolean(user?.userId) && canSeeReturnedCitizenRequests,
    refetchInterval: 60_000,
    staleTime: 30_000,
  })
  const returnedCitizenRequestsNavCount = returnedCitizenRequestsCountQuery.data ?? 0

  const waitingWhatsAppReplyQuery = useQuery({
    queryKey: queryKeys.conversations.waitingReplyCount(),
    queryFn: async () => {
      const trusted = await resolveTrustedNetwork()
      if (!trusted) {
        const result = await api.getCitizenConversationsGrid({ grid: { page: 1, pageSize: 1, view: 'unread' } })
        return result.totalCount
      }
      const conversations = await api.getCitizenConversations()
      return conversations.filter(c => isWaitingForConversationResponse(c)).length
    },
    enabled: Boolean(user?.userId) && (user?.role === 'Operator' || user?.role === 'SystemAdmin'),
    refetchInterval: 30_000,
    staleTime: 15_000,
  })
  const waitingWhatsAppReplyCount = waitingWhatsAppReplyQuery.data ?? 0

  const navCountsQuery = useQuery({
    queryKey: queryKeys.dashboard.snapshot({ departmentId: activeDeptId }),
    queryFn: () => api.getDashboard(),
    enabled: Boolean(user?.userId),
    refetchInterval: 60_000,
    staleTime: 30_000,
  })

  const navDashboardCounts = navCountsQuery.data

  const incomingPendingApprovalCountQuery = useIncomingPendingApprovalCount(user, i18n.language)
  const incomingPendingApprovalNavCount = incomingPendingApprovalCountQuery.data ?? 0

  const myTasksNavBadgeCount = navDashboardCounts?.myPendingTaskNavBadgeCount ?? navDashboardCounts?.myPendingTaskCount
  const isCitizenRequestOperator = Boolean(user?.userId) && getEffectiveUserRoles(user).includes('Operator')
  useWhatsAppInboundMessageSound(isCitizenRequestOperator)
  useWhatsAppTabUnreadBadge(isCitizenRequestOperator)
  useNavBadgeCountSound(myTasksNavBadgeCount, navCountsQuery.isSuccess, '/my-tasks', { playOnTargetPage: false })
  useNavBadgeCountSound(incomingPendingApprovalNavCount, incomingPendingApprovalCountQuery.isSuccess, '/incoming-requests')
  useNavBadgeCountSound(navDashboardCounts?.outgoingPendingCount ?? 0, navCountsQuery.isSuccess, '/outgoing-requests', { playOnTargetPage: false })
  useNavBadgeCountSound(pendingCitizenMessageApprovalCount, pendingCitizenMessageApprovalQuery.isSuccess, '/citizen-message-approval')
  useNavBadgeCountSound(pendingSmsDeliveryApprovalCount, pendingSmsDeliveryApprovalQuery.isSuccess, '/sms-delivery-approval')
  useNavBadgeCountSound(pendingEdevletReplyApprovalCount, pendingEdevletReplyApprovalQuery.isSuccess, '/edevlet-reply-approval')
  useNavBadgeCountSound(returnedCitizenRequestsNavCount, returnedCitizenRequestsCountQuery.isSuccess, '/returned-citizen-requests')

  const hasReporterRole = getEffectiveUserRoles(user).includes('Reporter')
  const isManagerWithReporter = user?.role === 'Manager' && hasReporterRole
  const isReporterNav = user?.role === 'Reporter' || isManagerWithReporter
  const isOperatorNav = user?.role === 'Operator'
  const isCitizenDashboardNav = isReporterNav || isOperatorNav
  const showCitizenDashboard = canAccessCitizenLicensedRoute('/dashboard')
  const isInternalModuleUsable = isModuleUsable('internal')
  const navItemConfigs: NavLinkConfigEx[] = [
    ...(isOperatorNav
      ? [
          { pageKey: 'dashboard' as const, path: '/dashboard/birimler', label: t('nav.dashboard', 'Anasayfa'), icon: LayoutDashboard },
          ...(showCitizenDashboard
            ? [{ pageKey: 'dashboard' as const, path: '/dashboard', label: t('nav.citizenPanel', 'Vatandaş Paneli'), icon: LayoutDashboard }]
            : []),
          { pageKey: 'citizenRequestMap' as const, path: '/citizen-request-map', label: t('nav.citizenRequestMap', 'Vatandaş Talep Haritası'), icon: MapPin },
          { pageKey: 'citizenDirectory' as const, path: '/citizen-directory', label: t('nav.citizenDirectory', 'Vatandaş Bilgi Listesi'), icon: Contact, separatorAfter: true },
        ]
      : isReporterNav
        ? [
            ...(showCitizenDashboard
              ? [{ pageKey: 'dashboard' as const, path: '/dashboard', label: t('nav.dashboardCitizen', 'Anasayfa - Vatandaş'), icon: LayoutDashboard }]
              : []),
            { pageKey: 'citizenRequestMap' as const, path: '/citizen-request-map', label: t('nav.citizenRequestMap', 'Vatandaş Talep Haritası'), icon: MapPin },
            { pageKey: 'citizenDirectory' as const, path: '/citizen-directory', label: t('nav.citizenDirectory', 'Vatandaş Bilgi Listesi'), icon: Contact, separatorAfter: !isInternalModuleUsable },
            ...(isInternalModuleUsable
              ? [
                  { pageKey: 'dashboard' as const, path: '/dashboard/birimler', label: t('nav.dashboardDepartments', 'Anasayfa - Birimler'), icon: LayoutDashboard, separatorBefore: true, separatorAfter: true },
                ]
              : []),
          ]
            : [
            { pageKey: 'dashboard' as const, path: showCitizenDashboard ? '/dashboard' : '/dashboard/birimler', label: t('nav.dashboard'), icon: LayoutDashboard, separatorAfter: true },
          ]),
    ...(isManagerWithReporter
      ? [{ pageKey: 'dashboard' as const, path: '/dashboard/mudurluk', label: t('nav.dashboard', 'Anasayfa'), icon: LayoutDashboard, separatorAfter: true }]
      : []),
    { pageKey: 'edevletActivityPlan' as const, path: '/edevlet/activity-plan', label: 'e-Devlet Günlük Faaliyet\nPlanı Oluştur', iconImageSrc: '/icons/e-devlet.png', multilineLabel: true },
    { pageKey: 'edevletActivityPlansList' as const, path: '/edevlet/activity-plans', label: 'e-Devlet Günlük Faaliyet\nPlanları Listesi', iconImageSrc: '/icons/e-devlet.png', multilineLabel: true },
    { pageKey: 'createRequest' as const, path: '/requests/new', label: t('nav.createRequest', 'Talep Oluştur'), icon: isCitizenOnlyLicense() || isCitizenRequestOperator ? Phone : ClipboardPlus, iconClassName: isCitizenOnlyLicense() || isCitizenRequestOperator ? 'text-sky-400 !size-4' : undefined },
    { pageKey: 'myRequests' as const, path: '/my-requests?view=pending', label: t('nav.myRequests', 'Taleplerim'), icon: ClipboardList },
    // Vatandaş Talepleri grubu: WhatsApp + Sms Onayı — aynı emphasized hiza/punto (#621 / #6a6b6c8e).
    { pageKey: 'social' as const, path: '/social', label: t('nav.social'), icon: MessageSquareMore, children: [
      { path: '/whatsapp', label: t('whatsapp.navTitle', 'WhatsApp'), iconImageSrc: '/icons/whatsapp.webp', emphasized: true, badgeCount: waitingWhatsAppReplyCount || undefined },
      ...(edevletChannelActive
        ? [{ path: '/edevlet/basvurular', label: t('nav.edevletBasvurular', 'e-Devlet'), iconImageSrc: '/icons/e-devlet.png', emphasized: true, badgeCount: edevletPendingCountQuery.data || undefined }]
        : []),
      { pageKey: 'smsDeliveryApproval' as const, path: '/sms-delivery-approval', label: t('nav.smsDeliveryApproval', 'Sms Onayı'), icon: MessageSquareText, emphasized: true, badgeCount: pendingSmsDeliveryApprovalCount },
      ...(edevletChannelActive
        ? [{ pageKey: 'edevletReplyApproval' as const, path: '/edevlet-reply-approval', label: t('nav.edevletReplyApproval', 'e-Devlet Cevap Onayı'), iconImageSrc: '/icons/e-devlet.png', emphasized: true, badgeCount: pendingEdevletReplyApprovalCount }]
        : []),
    ] },
    { pageKey: 'returnedCitizenRequests' as const, path: '/returned-citizen-requests', label: t('nav.returnedCitizenRequests', 'İade Edilen Talepler').replace('\n', ' '), icon: Undo2, emphasized: true, badgeCount: returnedCitizenRequestsNavCount || undefined, requiredRole: 'Operator' },
    { pageKey: 'whatsappMessageApprovalLogs' as const, path: '/whatsapp-message-approval-logs', label: t('nav.whatsappMessageApprovalLogs', 'Whatsapp Mesaj Logları'), icon: ScrollText, emphasized: true },
    // Sistem Admin vb.: dizin Vatandaş Talepleri grubundan sonra (eski konum).
    ...(!isCitizenDashboardNav
      ? [
          { pageKey: 'citizenRequestMap' as const, path: '/citizen-request-map', label: t('nav.citizenRequestMap', 'Vatandaş Talep Haritası'), icon: MapPin },
          { pageKey: 'citizenDirectory' as const, path: '/citizen-directory', label: t('nav.citizenDirectory', 'Vatandaş Bilgi Listesi'), icon: Contact },
        ]
      : []),
    { pageKey: 'incomingRequests' as const, path: '/incoming-requests?kind=all', label: t('nav.incomingRequests', 'Birime Gelen Talepler'), icon: FolderKanban, badgeCount: incomingPendingApprovalNavCount },
    { pageKey: 'outgoingRequests' as const, path: '/outgoing-requests', label: t('nav.outgoingRequests', 'Birimden Giden Talepler'), icon: ArrowUpRight, separatorAfter: true, badgeCount: navDashboardCounts?.outgoingPendingCount ?? 0 },
    { pageKey: 'citizenMessageApproval' as const, path: '/citizen-message-approval', label: t('nav.citizenMessageApproval', 'Vatandaşa Gönderilecek\nMesaj Onayı'), labelLines: [t('nav.citizenMessageApprovalLine1', 'Vatandaşa Gönderilecek'), t('nav.citizenMessageApprovalLine2', 'Mesaj Onayı')], icon: Send, multilineLabel: true, badgeCount: pendingCitizenMessageApprovalCount },
    { pageKey: 'createRoutineTask' as const, path: '/routine-tasks/new', label: t('nav.createRoutineTask', 'Rutin Görev Oluştur'), icon: ClipboardCheck, separatorBefore: true },
    { pageKey: 'myTasks' as const, path: '/my-tasks?view=pending', label: t('nav.myTasks', 'Görevlerim'), icon: ListChecks, badgeCount: navDashboardCounts?.myPendingTaskNavBadgeCount ?? navDashboardCounts?.myPendingTaskCount ?? 0 },
    { pageKey: 'departmentTasks' as const, path: '/department-tasks?flow=all', label: t('nav.departmentTasks', 'Birimdeki Görevler'), icon: SquareKanban, badgeCount: navDashboardCounts?.deptPendingTaskCount ?? 0 },
    { path: '/staff-tasks', label: t('nav.staffTasks', 'Personelimin Görevleri'), icon: Users, requiredRole: 'Manager', separatorAfterCount: 1 },
    { pageKey: 'display' as const, path: '/display', label: t('nav.display'), icon: MonitorUp, newTab: true },
    { pageKey: 'settings' as const, path: '/settings', label: t('nav.settings'), icon: Settings2 },
    { pageKey: 'audit' as const, path: '/audit', label: t('nav.audit'), icon: ScrollText },
    { pageKey: 'users' as const, path: '/users', label: t('nav.users'), icon: Users },
    { pageKey: 'departments' as const, path: '/departments', label: t('nav.departments'), icon: Building },
  ]

  const navItems = navItemConfigs.reduce<SidebarNavItem[]>((items, item) => {
    const roles = getEffectiveUserRoles(user)
    const canUseParent = item.requiredRole
      ? user?.role === item.requiredRole
      : item.pageKey
        ? canUserAccessPage(user, item.pageKey)
        : false
    const visibleChildren = (item.children ?? []).filter(child => {
      if (child.path && !canAccessCitizenLicensedRoute(child.path)) return false
      if (child.pageKey) return canAnyRoleAccessPage(roles, child.pageKey)
      return canUseParent
    })
    if (item.path && !canAccessCitizenLicensedRoute(item.path)) return items
    const canUse = canUseParent || visibleChildren.length > 0
    if (canUse) {
      if (item.separatorBefore && items.length > 0) items.push({ type: 'separator' })
      if (item.children && item.children.length > 0) {
        if (visibleChildren.length === 0) return items
        items.push({
          type: 'group',
          label: item.label,
          icon: item.icon!,
          path: item.path,
          children: visibleChildren.map(child => ({
            path: child.path,
            label: child.label,
            icon: child.icon,
            iconImageSrc: child.iconImageSrc,
            newTab: child.newTab,
            emphasized: child.emphasized,
            multilineLabel: child.multilineLabel,
            badgeCount: child.badgeCount,
          })),
        })
      } else {
        items.push({ path: item.path, label: item.label, icon: item.icon, iconImageSrc: item.iconImageSrc, multilineLabel: item.multilineLabel, labelLines: item.labelLines, badgeCount: item.badgeCount, newTab: item.newTab, iconClassName: item.iconClassName })
      }
      const separatorAfterCount = item.separatorAfterCount ?? (item.separatorAfter ? 1 : 0)
      for (let separatorIndex = 0; separatorIndex < separatorAfterCount; separatorIndex += 1) {
        items.push({ type: 'separator' })
      }
    }
    return items
  }, [])
  void accessVersion

  const canSeeWhatsAppNotifications = useMemo(
    () => getEffectiveUserRoles(user).includes('Operator'),
    [user, accessVersion],
  )
  const hideMapPageChatFabs = location.pathname === '/citizen-request-map'
  const hideWhatsAppFabOnMobile = hideMapPageChatFabs || location.pathname === '/whatsapp'

  const handleLogout = useCallback(() => {
    void logout()
    navigate('/')
  }, [logout, navigate])

  const breadcrumbSegments = location.pathname.split('/').filter(Boolean)

  const viewParam = useMemo(() => new URLSearchParams(location.search).get('view') ?? '', [location.search])
  const statusParam = useMemo(() => new URLSearchParams(location.search).get('status') ?? '', [location.search])
  const requestKindParam = useMemo(() => new URLSearchParams(location.search).get('kind') ?? '', [location.search])

  const myRequestsViewLabels: Record<string, string> = {
    pending: t('nav.myRequestsPending', 'Bekleyen Taleplerim'),
    approved: t('nav.myRequestsApproved', 'Onaylanan Taleplerim'),
    'in-progress': t('jobs.myViews.inProgress', 'Yapılmakta Olan Taleplerim'),
    overdue: t('jobs.myViews.overdue', 'Geciken Taleplerim'),
    completed: t('jobs.myViews.completed', 'Tamamlanan Taleplerim'),
    rejected: t('nav.myRequestsRejected', 'İptal Taleplerim'),
    all: t('nav.myRequestsAll', 'Tüm Taleplerim'),
  }
  const myRequestsViewIcons: Record<string, typeof LayoutDashboard> = {
    pending: Clock3,
    approved: CheckCircle2,
    'in-progress': Workflow,
    overdue: Clock3,
    completed: ClipboardCheck,
    rejected: XCircle,
    all: Inbox,
  }

  const myTasksViewLabels: Record<string, string> = {
    pending: t('nav.myTasksPending', 'Bekleyen Görevlerim'),
    open: t('nav.myTasksPending', 'Bekleyen Görevlerim'),
    overdue: t('tasks.myViews.overdue', 'Geciken Görevlerim'),
    completed: t('nav.myTasksCompleted', 'Tamamlanan Görevlerim'),
    rejected: t('nav.myTasksRejected', 'İptal Görevlerim'),
    all: t('nav.myTasksAll', 'Tüm Görevlerim'),
  }
  const myTasksViewIcons: Record<string, typeof LayoutDashboard> = {
    pending: Clock3,
    open: Clock3,
    overdue: Clock3,
    completed: ClipboardCheck,
    rejected: XCircle,
    all: Inbox,
  }
  const outgoingRequestsViewLabels: Record<string, string> = {
    pending: t('jobs.outgoingViews.pending', 'Bekleyen Talepler'),
    approved: t('jobs.outgoingViews.approved', 'Birim Dışı Onay Bekleyen Talepler'),
    'in-progress': t('jobs.outgoingViews.inProgress', 'Yapılmakta Olan Talepler'),
    overdue: t('jobs.outgoingViews.overdue', 'Geciken Talepler'),
    completed: t('jobs.outgoingViews.completed', 'Tamamlanan Talepler'),
    rejected: t('jobs.outgoingViews.rejected', 'Reddedilen/İptal Talepler'),
    all: t('jobs.outgoingViews.all', 'Tümü'),
  }
  const outgoingRequestsViewIcons: Record<string, typeof LayoutDashboard> = {
    pending: Clock3,
    approved: CheckCircle2,
    'in-progress': Workflow,
    overdue: Clock3,
    completed: ClipboardCheck,
    rejected: XCircle,
    all: Inbox,
  }
  // Birime Gelen breadcrumb sekmeyi status query ile takip eder (card #1696).
  const incomingRequestsStatusLabels: Record<string, string> = {
    'pending-approval': t('jobs.scopes.pendingApprovalRequests', 'Onay Bekleyen Talepler'),
    approved: t('jobs.scopes.departmentPool', 'Onaylanan Talepler'),
    'in-progress': t('jobs.outgoingViews.inProgress', 'Yapılmakta Olan Talepler'),
    overdue: t('jobs.scopes.overdue', 'Geciken Talepler'),
    completed: t('jobs.scopes.completed', 'Tamamlanan Talepler'),
    cancelled: t('jobs.scopes.rejected', 'İptal Talepler'),
    all: t('jobs.scopes.all', 'Tümü'),
  }
  const incomingRequestsStatusIcons: Record<string, typeof LayoutDashboard> = {
    'pending-approval': Clock3,
    approved: CheckCircle2,
    'in-progress': Workflow,
    overdue: Clock3,
    completed: ClipboardCheck,
    cancelled: XCircle,
    all: Inbox,
  }
  const incomingStatusKey = statusParam || 'pending-approval'
  const flowParam = useMemo(() => new URLSearchParams(location.search).get('flow') ?? '', [location.search])
  const departmentTasksViewLabels: Record<string, string> = {
    internal: t('nav.departmentTasksInternal', 'Birim İçi Görevler'),
    external: t('nav.departmentTasksExternal', 'Birim Dışı Görevler'),
    all: t('nav.departmentTasksAll', 'Birim İçi/Dışı Tüm Görevler'),
  }
  const departmentTasksViewIcons: Record<string, typeof LayoutDashboard> = {
    internal: SquareKanban,
    external: Workflow,
    all: CircleDot,
  }
  const requestKindLabels: Record<string, string> = {
    internal: t('requests.create.internalTitle', 'Birim İçi'),
    external: t('requests.create.externalTitle', 'Birim Dışı'),
    citizen: t('requests.create.citizenTitle', 'Vatandaş Talepleri'),
  }
  const requestKindIcons: Record<string, typeof LayoutDashboard> = {
    internal: SquareKanban,
    external: Workflow,
    citizen: MessageSquareMore,
  }

  const breadcrumbLabels: Record<string, string> = {
    dashboard: user?.role === 'Reporter' || user?.role === 'Operator' || (user?.role === 'Manager' && getEffectiveUserRoles(user).includes('Reporter'))
      ? t('nav.dashboardCitizen', 'Anasayfa - Vatandaş')
      : t('nav.dashboard'),
    mudurluk: t('nav.dashboard', 'Anasayfa'),
    // Operatör birim anasayfası: breadcrumb da "Anasayfa" (#6a75bed6).
    birimler: user?.role === 'Operator'
      ? t('nav.dashboard', 'Anasayfa')
      : t('nav.dashboardDepartments', 'Anasayfa - Birimler'),
    requests: t('nav.createRequest', 'Talep Oluştur'),
    new: t('nav.createRequest', 'Talep Oluştur'),
    'my-tasks': (viewParam && myTasksViewLabels[viewParam]) || t('nav.myTasks', 'Görevlerim'),
    'my-requests': (viewParam && myRequestsViewLabels[viewParam]) || t('nav.myRequests', 'Taleplerim'),
    'outgoing-requests': (viewParam && outgoingRequestsViewLabels[viewParam]) || t('nav.outgoingRequests', 'Birimden Giden Talepler'),
    'department-tasks': (flowParam && departmentTasksViewLabels[flowParam]) || t('nav.departmentTasks', 'Birimdeki Görevler'),
    'staff-tasks': t('nav.staffTasks', 'Personelimin Görevleri'),
    'incoming-requests': incomingRequestsStatusLabels[incomingStatusKey] || t('jobs.scopes.pendingApprovalRequests', 'Onay Bekleyen Talepler'),
    'returned-citizen-requests': t('nav.returnedCitizenRequests', 'İade Edilen Talepler'),
    'whatsapp-message-approval-logs': t('nav.whatsappMessageApprovalLogs', 'Whatsapp Mesaj Logları'),
    tasks: t('nav.incomingRequests', 'Birime Gelen Talepler'),
    directorate: t('nav.jobs'),
    coordinated: t('nav.jobs'),
    jobs: t('nav.jobs'),
    display: t('nav.display'),
    social: t('nav.social'),
    whatsapp: 'WhatsApp',
    basvurular: t('nav.edevletBasvurular', 'e-Devlet'),
    'citizen-request-map': t('nav.citizenRequestMap', 'Vatandaş Talep Haritası'),
    'citizen-directory': t('nav.citizenDirectory', 'Vatandaş Bilgi Listesi'),
    'citizen-message-approval': t('nav.citizenMessageApprovalBreadcrumb', 'Vatandaş Mesaj Onayı'),
    'sms-delivery-approval': t('nav.smsDeliveryApprovalBreadcrumb', 'Sms Onayı'),
    'edevlet-reply-approval': t('nav.edevletReplyApproval', 'e-Devlet Cevap Onayı'),
    departments: t('nav.departments'),
    users: t('nav.users'),
    audit: t('nav.audit'),
    settings: t('nav.settings'),
  }

  const breadcrumbParent: Record<string, string> = {
    'my-tasks': t('nav.myTasks', 'Görevlerim'),
    'my-requests': t('nav.myRequests', 'Taleplerim'),
    'outgoing-requests': t('nav.outgoingRequests', 'Birimden Giden Talepler'),
    'department-tasks': t('nav.departmentTasks', 'Birimdeki Görevler'),
    'staff-tasks': t('nav.staffTasks', 'Personelimin Görevleri'),
    'incoming-requests': t('nav.incomingRequests', 'Birime Gelen Talepler'),
    'returned-citizen-requests': t('nav.returnedCitizenRequests', 'İade Edilen Talepler'),
    'whatsapp-message-approval-logs': t('nav.whatsappMessageApprovalLogs', 'Whatsapp Mesaj Logları'),
    tasks: t('nav.incomingRequests', 'Birime Gelen Talepler'),
    directorate: t('nav.incomingRequests', 'Birime Gelen Talepler'),
    coordinated: t('nav.incomingRequests', 'Birime Gelen Talepler'),
    jobs: t('nav.incomingRequests', 'Birime Gelen Talepler'),
    display: t('nav.display'),
    whatsapp: t('nav.social', 'Vatandaş Talepleri'),
    basvurular: t('nav.social', 'Vatandaş Talepleri'),
    'sms-delivery-approval': t('nav.social', 'Vatandaş Talepleri'),
    'edevlet-reply-approval': t('nav.social', 'Vatandaş Talepleri'),
    departments: t('nav.groupAdmin'),
    users: t('nav.groupAdmin'),
    audit: t('nav.groupAdmin'),
    settings: t('nav.groupAdmin'),
  }

  const breadcrumbParentIcon: Record<string, typeof LayoutDashboard> = {
    'my-tasks': ListChecks,
    'my-requests': Clock3,
    'outgoing-requests': ArrowUpRight,
    'department-tasks': SquareKanban,
    'staff-tasks': Users,
    'incoming-requests': FolderKanban,
    'returned-citizen-requests': Undo2,
    tasks: SquareKanban,
    directorate: FolderKanban,
    coordinated: Workflow,
    jobs: FolderKanban,
    display: MonitorUp,
    whatsapp: MessageSquareMore,
    basvurular: MessageSquareMore,
    'sms-delivery-approval': MessageSquareMore,
    'edevlet-reply-approval': MessageSquareMore,
    departments: Building,
    users: Users,
    audit: ScrollText,
    settings: Settings2,
  }

  const breadcrumbSkipSegments = new Set(['projects', 'requests'])

  const breadcrumbIcon: Record<string, typeof LayoutDashboard> = {
    dashboard: LayoutDashboard,
    requests: ClipboardPlus,
    new: ClipboardPlus,
    'my-tasks': (viewParam && myTasksViewIcons[viewParam]) || ListChecks,
    'my-requests': (viewParam && myRequestsViewIcons[viewParam]) || Clock3,
    'outgoing-requests': (viewParam && outgoingRequestsViewIcons[viewParam]) || ArrowUpRight,
    'department-tasks': (flowParam && departmentTasksViewIcons[flowParam]) || SquareKanban,
    'staff-tasks': Users,
    'incoming-requests': (incomingRequestsStatusIcons[incomingStatusKey]) || FolderKanban,
    'returned-citizen-requests': Undo2,
    tasks: SquareKanban,
    directorate: FolderKanban,
    coordinated: Workflow,
    jobs: FolderKanban,
    display: MonitorUp,
    social: MessageSquareMore,
    basvurular: MessageSquareMore,
    'citizen-message-approval': Send,
    'sms-delivery-approval': MessageSquareText,
    'edevlet-reply-approval': MessageSquareText,
    departments: Building,
    users: Users,
    audit: ScrollText,
    settings: Settings2,
  }
  const visibleBreadcrumbSegments = breadcrumbSegments.filter(segment => !breadcrumbSkipSegments.has(segment))
  // Anasayfa kökünde "Ana Sayfa" butonu zaten aynı yeri temsil ediyor; ikinci bir "Anasayfa"
  // segmenti göstermek görsel tekrar yaratıyordu (card #2248).
  const isDashboardRoot = location.pathname === '/dashboard' || location.pathname === '/dashboard/birimler'
  const currentBreadcrumbSegment = isDashboardRoot ? undefined : visibleBreadcrumbSegments.at(-1)
  const requestKindBreadcrumbLabel = currentBreadcrumbSegment === 'new' ? requestKindLabels[requestKindParam] : null
  const currentBreadcrumbParent = currentBreadcrumbSegment ? (requestKindBreadcrumbLabel ? t('nav.createRequest', 'Talep Oluştur') : breadcrumbParent[currentBreadcrumbSegment]) : null
  const currentBreadcrumbLabel = currentBreadcrumbSegment ? requestKindBreadcrumbLabel || breadcrumbLabels[currentBreadcrumbSegment] || currentBreadcrumbSegment : null
  const CurrentBreadcrumbParentIcon = currentBreadcrumbSegment ? (requestKindBreadcrumbLabel ? ClipboardPlus : breadcrumbParentIcon[currentBreadcrumbSegment]) : null
  const CurrentBreadcrumbIcon = currentBreadcrumbSegment ? (requestKindBreadcrumbLabel ? requestKindIcons[requestKindParam] : breadcrumbIcon[currentBreadcrumbSegment]) : null
  const currentBreadcrumbIconImageSrc = currentBreadcrumbSegment === 'whatsapp'
    ? '/icons/whatsapp.webp'
    : currentBreadcrumbSegment === 'basvurular'
      ? '/icons/e-devlet.png'
      : null

  return (
    <div className="flex min-h-dvh flex-col bg-[color:var(--color-sidebar)] lg:h-dvh lg:overflow-hidden">
      <SessionIdleWarning onLogout={handleLogout} />
      <SessionSupersededWarning onLogout={handleLogout} />
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-900 focus:shadow-lg">
        Skip to content
      </a>
      <div className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-white/94 px-3 py-2.5 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="sidebar-chip text-slate-700"
              onClick={openMobileNav}
              aria-label={t('nav.openMenu', 'Open menu')}
            >
              <Menu className="size-4.5" />
            </button>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-slate-950">{institutionName}</div>
              <div className="truncate text-xs text-[color:var(--color-muted-foreground)]">{user?.displayName}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <UserGuideLink />
            <Button variant="destructive" onClick={handleLogout} className="header-logout-btn gap-2 px-5">
              <LogOut className="size-4.5" />
              {t('shell.logout')}
            </Button>
          </div>
        </div>
      </div>

      {isMobileNavOpen ? (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t('nav.navigation', 'Navigation')}
          onKeyDown={(e) => { if (e.key === 'Escape') closeMobileNav() }}
          onTouchStart={onMobileNavTouchStart}
          onTouchMove={onMobileNavTouchMove}
          onTouchEnd={onMobileNavTouchEnd}
        >
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/40"
            style={{
              opacity: Math.max(0, 1 + mobileNavDragX / 320),
              transition: mobileNavDragging ? 'none' : 'opacity 240ms ease-out',
            }}
            onClick={closeMobileNav}
            aria-label="Close navigation"
          />
          <aside
            className="sidebar-shell relative z-10 flex h-full w-[88vw] max-w-[320px] flex-col p-3 shadow-2xl will-change-transform"
            style={{
              transform: `translateX(${mobileNavDragX}px)`,
              transition: mobileNavDragging ? 'none' : 'transform 240ms ease-out',
            }}
          >
            <div className="relative rounded-[var(--radius-xl)] border border-white/8 bg-white/6 p-2.5 pt-10">
              {/* Desktop sidebar'daki gibi sol üst köşede Atatürk; belediye logosu mobil menüde
                  daha geniş (varsayılan 96px kare çok küçüktü) (card #1205). */}
              <img
                src="/header-ataturk.png"
                alt="Atatürk"
                className="mobile-sidebar-ataturk absolute left-0 top-0 z-10 h-11 w-auto select-none opacity-80 pointer-events-none"
              />
              <div className="flex min-w-0 flex-col items-center gap-3 text-center">
                <MunicipalitySeal
                  alt={`${institutionName} logo`}
                  src={logoUrl}
                  className="mobile-sidebar-seal h-[4.5rem] w-36 max-w-full rounded-xl border-white/18"
                  imageClassName="h-[68%] w-[68%]"
                />
                <div className="mobile-sidebar-brand min-w-0">
                  <div className="mobile-sidebar-title text-base font-semibold leading-tight break-words text-white text-center">{t('shell.subtitle', { municipalityName })}</div>
                </div>
              </div>
              <button type="button" className="sidebar-chip absolute right-3 top-3" onClick={closeMobileNav} aria-label="Close menu">
                <X className="size-4" />
              </button>
            </div>
            <div className="sidebar-scroll-area mt-3 flex-1 overflow-y-auto">
              <SidebarNav items={navItems} onNavigate={closeMobileNav} compactLabels={user?.role === 'Manager'} />
            </div>
            <div className="shrink-0 pt-2">
              <div className="rounded-[var(--radius-xl)] border border-white/8 bg-white/6 px-3 py-2.5">
                <p className="mb-2 text-center text-[0.55rem] font-bold tracking-[0.18em] text-white/25 uppercase select-none">
                  v{__APP_VERSION__}
                </p>
                <div className="flex items-center gap-1">
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/10"
                  >
                    <Mail className="size-5 shrink-0 text-white/60" />
                    <div className="min-w-0">
                      <p className="text-[0.58rem] font-bold uppercase tracking-wider text-white/30">
                        {t('shell.supportLine', 'Destek Hattı')}
                      </p>
                      <p className="truncate text-[0.72rem] font-bold text-white/55">{SUPPORT_EMAIL}</p>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      closeMobileNav()
                      openLumespecSupport()
                    }}
                    title={t('support.dialogTitle', 'Lumespec Destek')}
                    aria-label={t('support.dialogTitle', 'Lumespec Destek')}
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <CircleHelp className="size-5" />
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main area: sidebar + content — fills remaining height */}
      <div className="flex flex-1 min-h-0 lg:overflow-hidden">
      <aside
        style={{ zoom: zoom.sidebar }}
        className={`sidebar-shell relative hidden h-full shrink-0 flex-col border-r px-2.5 py-2.5 transition-[width] duration-200 lg:flex ${isSidebarCollapsed ? 'w-[80px]' : 'w-[272px]'}`}
      >
        <img
          src="/header-ataturk.png"
          alt="Atatürk"
          className="absolute left-0 top-0 h-16 w-auto opacity-80 select-none pointer-events-none z-10"
        />
        <div className="flex h-full flex-col gap-2.5 rounded-[var(--radius-2xl)] border border-white/6 bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01))] p-2.5">
          <div className="relative rounded-[var(--radius-xl)] p-2.5">
            {!isSidebarCollapsed ? (
              <div className="flex flex-col items-center gap-3.5">
                <MunicipalitySeal
                  alt={`${institutionName} logo`}
                  src={logoUrl}
                  className="h-[5.25rem] w-[85%] max-w-[11.5rem] rounded-[1.65rem]"
                  imageClassName="h-[72%] w-[72%]"
                />
                {/* Marka metni logo altına biraz boşlukla (card #1699). */}
                <div className="sidebar-brand-title min-w-0 w-full border-b border-white/18 pt-0.5 pb-2 text-center text-sm font-bold leading-tight break-words text-white">{t('shell.subtitle', { municipalityName })}</div>
              </div>
            ) : (
              <div className="flex justify-center">
                <MunicipalitySeal compact alt={`${institutionName} logo`} src={logoUrl} imageClassName="h-[72%] w-[72%]" />
              </div>
            )}
          </div>

          <button
            type="button"
            className="sidebar-collapse-toggle hidden lg:inline-flex"
            onClick={() => setIsSidebarCollapsed(current => !current)}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isSidebarCollapsed ? <ChevronRight className="size-3.5" /> : <ChevronLeft className="size-3.5" />}
          </button>

          <div className="sidebar-scroll-area flex-1 overflow-x-visible overflow-y-auto">
            <SidebarNav
              items={navItems}
              collapsed={isSidebarCollapsed}
              compactLabels={user?.role === 'Manager'}
            />
          </div>

          {/* Sidebar footer: version + support email */}
          <div className="shrink-0 border-t border-white/20 pt-2">
            {!isSidebarCollapsed ? (
              <div className="rounded-[var(--radius-xl)] border border-white/8 bg-white/6 px-3 py-2.5">
                <p className="mb-2 text-center text-[0.55rem] font-bold tracking-[0.18em] text-white/25 uppercase select-none">
                  v{__APP_VERSION__}
                </p>
                <div className="flex items-center gap-1">
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/10"
                  >
                    <Mail className="size-3.5 shrink-0 text-white/60" />
                    <span className="truncate text-[0.68rem] font-semibold text-white/55">{SUPPORT_EMAIL}</span>
                  </a>
                  <button
                    type="button"
                    onClick={openLumespecSupport}
                    title={t('support.dialogTitle', 'Lumespec Destek')}
                    aria-label={t('support.dialogTitle', 'Lumespec Destek')}
                    className="flex size-7 shrink-0 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <CircleHelp className="size-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1 pb-0.5">
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  title={t('shell.supportLine', 'Destek Hattı')}
                  className="flex size-9 items-center justify-center rounded-xl transition-colors hover:bg-white/10"
                >
                  <Mail className="size-3.5 text-white/60" />
                </a>
                <button
                  type="button"
                  onClick={openLumespecSupport}
                  title={t('support.dialogTitle', 'Lumespec Destek')}
                  aria-label={t('support.dialogTitle', 'Lumespec Destek')}
                  className="flex size-9 items-center justify-center rounded-xl text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <CircleHelp className="size-3.5" />
                </button>
                <span className="text-[0.5rem] font-bold uppercase tracking-widest text-white/22 select-none">
                  v{__APP_VERSION__}
                </span>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="flex flex-1 min-w-0 min-h-0 flex-col">
      <div style={{ zoom: zoom.content }} className="app-content-shell m-0 min-w-0 flex-1 bg-white shadow-sm sm:my-2 sm:mr-2 sm:rounded-2xl sm:border sm:border-[var(--color-border)] md:flex md:min-h-0 md:flex-col md:overflow-visible">
        <div className="relative z-40 hidden items-center justify-between overflow-visible border-b border-[var(--color-border)] bg-white/94 px-5 py-2.5 backdrop-blur lg:flex">
          <nav className="flex min-w-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-1.5 py-1 text-sm text-[color:var(--color-muted-foreground)] shadow-sm" aria-label="Breadcrumb">
            <button type="button" className="inline-flex h-8 min-w-0 items-center gap-1 rounded-full px-2.5 font-semibold text-slate-600 hover:bg-white hover:text-slate-800" onClick={() => navigate('/dashboard')}>
              <Home className="size-4" />
              <span className="truncate">{t('nav.home')}</span>
            </button>
            {currentBreadcrumbParent ? (
              <>
                <ChevronRight className="size-3.5 shrink-0 text-slate-300" />
                <span className="inline-flex max-w-[14rem] min-w-0 items-center gap-1 px-2 font-semibold text-slate-500">
                  {CurrentBreadcrumbParentIcon ? <CurrentBreadcrumbParentIcon className="size-3.5 shrink-0" /> : null}
                  <span className="truncate">{currentBreadcrumbParent}</span>
                </span>
              </>
            ) : null}
            {currentBreadcrumbLabel ? (
              <>
                <ChevronRight className="size-3.5 shrink-0 text-slate-300" />
                <span className="inline-flex h-8 min-w-0 max-w-[18rem] items-center gap-1 rounded-full bg-white px-3 font-bold text-[color:var(--color-primary)] shadow-sm ring-1 ring-slate-200">
                  {currentBreadcrumbIconImageSrc ? <img src={currentBreadcrumbIconImageSrc} alt="" className="size-3.5 shrink-0" aria-hidden="true" /> : null}
                  {!currentBreadcrumbIconImageSrc && CurrentBreadcrumbIcon ? <CurrentBreadcrumbIcon className="size-3.5 shrink-0" /> : null}
                  <span className="truncate">{currentBreadcrumbLabel}</span>
                </span>
              </>
            ) : null}
          </nav>
          <div className="flex items-center gap-3 overflow-visible pt-0.5">
            <ExtensionSearchBar />
            <GlobalSearchBar />
            <div className="relative overflow-visible">
              <NotificationBell onOpenDetail={setNotificationDetailTarget} />
            </div>
            <UserGuideLink />
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                onClick={() => canOpenUserMenu && setIsUserMenuOpen(v => !v)}
                className={`flex min-w-0 max-w-[26rem] items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 shadow-sm${canOpenUserMenu ? ' cursor-pointer transition-colors hover:border-slate-300 hover:shadow-md' : ' cursor-default'}`}
                title={`${userDisplayName} - ${user?.departmentName || userRoleLabel}`}
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[color:var(--color-primary)] text-xs font-black text-white">
                  {userInitials}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-slate-900">{userDisplayName}</div>
                  <div className="whitespace-nowrap text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    {userDepartments.length > 1
                      ? (userDepartments.find(d => d.departmentId === activeDeptId)?.name ?? user?.departmentName ?? userRoleLabel)
                      : (user?.departmentName || userRoleLabel)}
                  </div>
                </div>
                {canOpenUserMenu && (
                  <ChevronDown className={`size-3.5 shrink-0 text-slate-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                )}
              </button>
              {isUserMenuOpen && canOpenUserMenu && (
                <div
                  role="menu"
                  aria-label={t('userMenu.label', 'Kullanıcı menüsü')}
                  className="absolute right-0 top-full z-50 mt-1.5 flex min-w-[220px] max-h-[min(70dvh,24rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl ring-1 ring-black/5"
                >
                  {userDepartments.length > 1 && (
                    <div className="min-h-0 flex-1 overflow-y-auto">
                      <div className="px-4 py-2 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-slate-400">
                        {t('departmentSwitcher.heading', 'Görev Yaptığım Birimler')}
                      </div>
                      <div className="pb-1.5" role="listbox" aria-label={t('departmentSwitcher.label', 'Birim seçin')}>
                        {userDepartments.map(dept => {
                          const isActive = dept.departmentId === activeDeptId
                          return (
                            <button
                              key={dept.departmentId}
                              role="option"
                              aria-selected={isActive}
                              type="button"
                              onClick={() => handleDeptSelect(dept)}
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-50"
                            >
                              <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[color:var(--color-primary)]/10">
                                <Building className="size-4 text-[color:var(--color-primary)]" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-sm font-semibold text-slate-800">{dept.name}</div>
                                {dept.isPrimary ? (
                                  <div className="text-xs text-slate-400">{t('departmentSwitcher.primaryLabel', 'Asıl Birim')}</div>
                                ) : null}
                              </div>
                              {isActive ? <Check className="size-4 shrink-0 text-[color:var(--color-primary)]" /> : null}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                  {isLocalUser && (
                    <div className={`shrink-0${userDepartments.length > 1 ? ' mt-auto border-t border-slate-100' : ''}`}>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => { setIsUserMenuOpen(false); setIsChangePasswordOpen(true) }}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-50"
                      >
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[color:var(--color-primary)]/10">
                          <KeyRound className="size-4 text-[color:var(--color-primary)]" />
                        </div>
                        <div className="truncate text-sm font-semibold text-slate-800">
                          {t('changePassword.menuItem', 'Parolamı Değiştir')}
                        </div>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            <Button variant="destructive" onClick={handleLogout} className="gap-2 px-5">
              <LogOut className="size-4.5" />
              {t('shell.logout')}
            </Button>
          </div>
        </div>
        <main
          id="main-content"
          className={`flex min-h-0 w-full max-w-none flex-1 flex-col overflow-x-hidden overflow-y-auto px-3 py-3 sm:px-4 lg:px-5 lg:py-3 xl:px-6 2xl:px-7${location.pathname === '/whatsapp' ? ' md:overflow-y-hidden' : ''}`}
        >
          {breadcrumbSegments.length > 0
            && location.pathname !== '/dashboard'
            && location.pathname !== '/dashboard/birimler' ? (
            // Geri butonunu banner'ın (desktop-page-shell) sol başlangıç hizasına getir:
            // aynı yatay iç boşluk (1 / 1.5 / 2rem) (card 661).
            // Anasayfa - Birimler'de geri yok (card #1889).
            <div className="mb-2 px-4 sm:px-6 lg:px-8">
              <button type="button" className="back-button" onClick={() => navigate(-1)}>
                ← {t('common.back', 'Geri')}
              </button>
            </div>
          ) : null}
          <Suspense fallback={<PageLoadingFallback />}>
            <Outlet key={activeDepartmentVersion} />
          </Suspense>
        </main>
      </div>
      <AppFooter />
      </div>
      </div> {/* end main area row */}
      <div className={`fixed-fab-stack pointer-events-none fixed right-5 z-[75] flex items-end gap-2${!isInternalModuleUsable ? ' fixed-fab-stack--vt-only' : ''}`}>
        {/* FAB sırası: WhatsApp → Kurum İçi Mesajlar → aşağı/yukarı (cards #1543/#1553). */}
        {/* Harita sayfalarında küçük ekranda sohbet FAB’leri zoom kontrollerini kapatır (#2694). */}
        <div className={`pointer-events-auto${hideWhatsAppFabOnMobile ? ' max-lg:hidden' : ''}`}>{canSeeWhatsAppNotifications ? <WhatsAppNotificationFab /> : null}</div>
        <div className={`pointer-events-auto${hideWhatsAppFabOnMobile ? ' max-lg:hidden' : ''}`}><WhatsAppDepartmentReviewFab /></div>
        <div className={`pointer-events-auto${hideMapPageChatFabs ? ' max-lg:hidden' : ''}`}>{isInternalModuleUsable ? <InternalMessagesFab /> : null}</div>
        <div className="pointer-events-auto"><ScrollFab /></div>
      </div>
      {pageToast ? (
        <Toast
          message={pageToast.message}
          type={pageToast.type}
          onClose={() => setPageToast(null)}
        />
      ) : null}
      {isChangePasswordOpen && <ChangePasswordModal onClose={() => setIsChangePasswordOpen(false)} />}
      {notificationDetailTarget?.kind === 'task' && (
        notificationDetailTarget.scope === 'department' ? (
          <TasksPage
            mode="departmentTasks"
            fixedScope="department"
            detailOnly
            notificationTaskId={notificationDetailTarget.id}
            onNotificationDetailClose={() => setNotificationDetailTarget(null)}
          />
        ) : (
          <TasksPage
            fixedScope="mine"
            detailOnly
            notificationTaskId={notificationDetailTarget.id}
            onNotificationDetailClose={() => setNotificationDetailTarget(null)}
          />
        )
      )}
      {notificationDetailTarget?.kind === 'job' && (
        <JobsPage
          mode="myRequests"
          detailOnly
          notificationJobId={notificationDetailTarget.id}
          onNotificationDetailClose={() => setNotificationDetailTarget(null)}
        />
      )}
    </div>
  )
}
