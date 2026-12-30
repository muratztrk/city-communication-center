import { useEffect, useLayoutEffect, useRef, useState, useCallback, Fragment, useMemo, lazy, Suspense, type ReactNode } from 'react'
import type { TFunction } from 'i18next'
import { Ban, Check, ClipboardList, ClipboardPlus, Eye, Loader2, Lock, MoreVertical, Paperclip, PenLine, Save, Search, Send, User, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { queryKeys } from '../api/queryKeys'
import { useAuth } from '../context/AuthContext'
import { ScopeChipDateRange } from '../components/ui/scope-chip-date-range'
import { TablePagination } from '../components/ui/table-pagination'
import { FilterableTh } from '../components/ui/FilterableTh'
import { TableEmptyStateRows } from '../components/ui/table-empty-state-rows'
import { useColumnFilters } from '../hooks/useColumnFilters'
import { useServerPagedGrid } from '../hooks/useServerPagedGrid'
import { useSortable } from '../hooks/useSortable'
import type {
  CitizenConversationSummary,
  CitizenConversationDetail,
  CitizenConversationTimelineEntry,
  Department,
  SocialMessage,
  UserQuickReplyTemplate,
} from '../types/platform'
import { getLocale } from '../utils/localization'
import { conversationSameDay, formatConversationDayDivider } from '../utils/conversationDayLabel'
import { ConversationEntryBubble } from '../components/ConversationEntryBubble'
import { ConversationSenderHeader } from '../components/ConversationSenderHeader'
import { WhatsAppOutboundAttachmentChip } from '../components/WhatsAppOutboundAttachmentChip'
import { DeferredComposerTextarea } from '../components/ui/DeferredComposerTextarea'
import { DeferredComposerInput } from '../components/ui/DeferredComposerInput'
import { formatStaffSenderLabel } from '../utils/formatConversationSenderLabel'
import { ConfirmDialog, type ConfirmDialogState } from '../components/ui/confirm-dialog'
import { Button } from '../components/ui/button'
import { ModalBackdrop } from '../components/ui/modal-backdrop'
import { createPortal } from 'react-dom'
import { emitPageToast } from '../components/ui/pageToast'
import { WhatsAppTemplatePicker } from '../components/WhatsAppTemplatePicker'
import { UserQuickReplyAddButton } from '../components/UserQuickReplyDialog'
import { conversationEntryMatchesChatSearch, filterVisibleConversationEntries } from '../utils/socialConversationContent'
import { WHATSAPP_RE_ENGAGEMENT_WARNING } from '../utils/formatWhatsAppDeliveryError'
import { isWhatsApp24hWindowOpen } from '../utils/whatsapp24hWindow'
import { conversationHasCitizenRequest, isConversationTicketOpen, isUrgentConversationPriority, isWaitingForConversationResponse, pickCreateRequestSocialMessageId, pickReplySocialMessageId, pickReplyTicket } from '../utils/whatsappConversationTicket'
import { DETAIL_ICON_PROPS } from '../components/jobs/my-request-detail/detailIcons'
import { formatTrNationalGrouped, matchesPhone, normalizePhone, sanitizeMobilePhoneInput } from '../utils/phoneNormalization'
import { citizenPhoneOrEmpty, formatDirectoryPhone, looksLikePhone } from '../utils/phoneDisplay'
import { CountryCallingCodeSelect } from '../components/ui/country-calling-code-select'
import {
  DEFAULT_PHONE_COUNTRY_ISO,
  composeStoredCitizenPhone,
  getCountryCallingCode,
  sanitizeForeignNationalInput,
  splitCitizenPhone,
  tryParsePastedCitizenPhone,
} from '../utils/countryCallingCodes'
import { getPhoneNsnLength } from '../utils/phoneNationalLengths'
import { getNeighborhoodsForDistrict } from '../data/izmir-locations'
import { useMunicipalityDistrictId } from '../hooks/useMunicipalityDistrictId'
import { normalizeTitleCaseField } from '../utils/textNormalization'
import { useSignalR, type WhatsAppMessagePayload } from '../hooks/useSignalR'
import { SingleSelectDropdown } from '../components/ui/single-select-dropdown'
import { formatBadgeCount } from '../utils/formatScopeChipBadgeCount'
import { CbsStreetNoDropdowns } from '../components/address/CbsStreetNoDropdowns'
import { stringListSelectOptions } from '../utils/formDropdownOptions'
import { ATTACHMENT_FILE_ACCEPT, isAllowedAttachmentFileName } from '../utils/attachmentAccept'
import { ATTACHMENT_MAX_TOTAL_BYTES } from '../utils/attachmentLimits'
import { ADDRESS_OPEN_ADDRESS_MAX_LENGTH } from '../utils/addressLimits'
import { formatConversationMessageTime, formatWhatsAppConversationListTime } from '../utils/conversationListTime'

const DUPLICATE_PENDING_SEND_ERROR_SNIPPET = 'gönderimi zaten devam ediyor veya tamamlanmış'
import { compareConversationEntriesByDisplayTime, latestVisibleEntryDisplayAt, resolveConversationEntryBubbleTime } from '../utils/conversationEntryTime'
import { formatDateTime } from '../components/jobs/my-request-detail/format'
import { syncWaitingWhatsAppReplyCount } from '../utils/syncWaitingWhatsAppReplyCount'
import { syncWhatsAppUnreadMessageCount } from '../utils/whatsappUnreadMessageCount'
import { suppressNewRecordSound } from '../utils/newRecordSoundSuppress'

const LazyCitizenRequestModal = lazy(() =>
  import('../components/CitizenRequestModal').then(module => ({ default: module.CitizenRequestModal })),
)

function scheduleIdleTask(task: () => void) {
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => task())
    return
  }
  window.setTimeout(task, 0)
}

// ─── helpers ────────────────────────────────────────────────────────────────

const WHATSAPP_META_TEMPLATE_CHANNEL = 'WhatsApp Meta'

const BLOCKED_LIST_DEFAULT_PAGE_SIZE = 5
const BLOCKED_LIST_PAGE_SIZE_OPTIONS = [5, 10, 25, 50]

function formatPhone(phone: string): string {
  return formatDirectoryPhone(phone) || phone
}

function conversationUsername(conv: { whatsAppUsername?: string | null }): string {
  return conv.whatsAppUsername?.trim() ?? ''
}

/** Telefon yokken liste/sohbet başlığı kullanıcı adıdır; user id yazılmaz (#4212). */
function conversationListTitle(conv: {
  citizenName?: string | null
  citizenPhone?: string | null
  whatsAppUsername?: string | null
}, fallback: string): string {
  const phone = citizenPhoneOrEmpty(conv.citizenPhone)
  if (!phone) return conversationUsername(conv) || fallback
  const name = conv.citizenName?.trim()
  return name || formatPhone(phone)
}

function conversationListPhone(conv: {
  citizenName?: string | null
  citizenPhone?: string | null
}): string {
  const phone = citizenPhoneOrEmpty(conv.citizenPhone)
  if (!phone || !conv.citizenName?.trim()) return ''
  return formatPhone(phone)
}

function toLocalPhoneFilterDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('90')) return digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1)
  return digits
}

function matchesBlockedListSearch(conv: CitizenConversationSummary, query: string): boolean {
  const trimmed = query.trim()
  if (!trimmed) return true
  const qLower = trimmed.toLocaleLowerCase('tr')
  const name = (conv.citizenName ?? '').trim().toLocaleLowerCase('tr')
  if (name.includes(qLower)) return true
  const username = (conv.whatsAppUsername ?? '').trim().toLocaleLowerCase('tr')
  if (username && (username.includes(qLower) || `@${username}`.includes(qLower))) return true
  const userId = (conv.whatsAppUserId ?? '').trim().toLocaleLowerCase('tr')
  if (userId && userId.includes(qLower)) return true
  const queryDigits = trimmed.replace(/\D/g, '').replace(/^90/, '').replace(/^0/, '')
  const phoneDigits = toLocalPhoneFilterDigits(conv.citizenPhone)
  if (queryDigits && phoneDigits.includes(queryDigits)) return true
  const formatted = formatPhone(citizenPhoneOrEmpty(conv.citizenPhone)).toLocaleLowerCase('tr')
  if (formatted.includes(qLower)) return true
  const staff = (conv.blockedByDisplayName ?? '').trim().toLocaleLowerCase('tr')
  if (staff.includes(qLower)) return true
  const reason = (conv.blockedReason ?? '').trim().toLocaleLowerCase('tr')
  return reason.includes(qLower)
}

/** İsimden baş harfleri çıkarır (en fazla 2). Harf yoksa null döner. */
function getInitials(value: string): string | null {
  const words = value.trim().split(/\s+/).filter(w => /\p{L}/u.test(w))
  if (words.length === 0) return null
  return words.slice(0, 2).map(w => w[0]?.toUpperCase() ?? '').join('')
}

function DateDivider({ label, light = false }: { label: string; light?: boolean }) {
  return (
    <div className="flex justify-center py-1.5">
      <span
        className={
          light
            ? 'rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200/80'
            : 'rounded-full bg-black/25 px-3 py-1 text-[11px] font-semibold text-white/90 backdrop-blur-sm'
        }
      >
        {label}
      </span>
    </div>
  )
}

function findClosestTimelineEntryIndex(
  timeline: CitizenConversationTimelineEntry[],
  anchorAtUtc: string,
  anchorSocialMessageId?: string | null,
): number {
  if (anchorSocialMessageId) {
    const exactIndex = timeline.findIndex(entry => entry.socialMessageId === anchorSocialMessageId)
    if (exactIndex >= 0) return exactIndex
  }

  const anchorTime = new Date(anchorAtUtc).getTime()
  if (Number.isNaN(anchorTime) || timeline.length === 0) {
    return Math.max(timeline.length - 1, 0)
  }

  let bestIndex = 0
  let bestDiff = Number.POSITIVE_INFINITY
  for (let index = 0; index < timeline.length; index += 1) {
    const diff = Math.abs(new Date(timeline[index].sentAt).getTime() - anchorTime)
    if (diff < bestDiff) {
      bestDiff = diff
      bestIndex = index
    }
  }
  return bestIndex
}

function ConversationStatusCounts({
  intake,
  inProgress,
  completed,
  compact = false,
}: {
  intake?: number
  inProgress?: number
  completed?: number
  compact?: boolean
}) {
  const { t } = useTranslation()
  const baseClass = compact ? 'text-[10px]' : 'text-[11px]'
  const counts: Array<{ value: ConversationStatusFilter; label: string; count: number; className: string }> = [
    { value: 'intake', label: t('whatsapp.intakeCountShort', 'İşleme Alınan'), count: intake ?? 0, className: 'text-slate-600' },
    { value: 'in-progress', label: t('whatsapp.inProgressCount', 'Yapılmakta'), count: inProgress ?? 0, className: 'text-orange-600' },
    { value: 'completed', label: t('whatsapp.completedCount', 'Tamamlandı'), count: completed ?? 0, className: 'text-emerald-700' },
  ]
  return (
    <div className={`flex items-center gap-x-0.5 ${baseClass} font-semibold whitespace-nowrap`}>
      {counts.map(item => (
        <span
          key={item.value}
          className={`shrink-0 px-0.5 py-0.5 ${item.className}`}
        >
          {item.label}: {item.count}
        </span>
      ))}
    </div>
  )
}

// ─── left panel: conversation list ────────────────────────────────────────────

type ConversationListFilter = 'all' | 'unread' | 'pendingApproval'
type ConversationStatusFilter = 'all' | 'intake' | 'in-progress' | 'completed' | 'cancelled'

function isRecentConversationTime(dateStr: string): boolean {
  const diffMin = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000)
  return diffMin >= 0 && diffMin < 60
}

/** Liste sırası ve saati: konuşmada görünen son balonun (gelen veya giden) saati. */
function conversationListTimestamp(conv: CitizenConversationSummary): string {
  return conv.lastVisibleMessageAt || conv.lastMessageAt
}

function isPendingApprovalClearedForCurrentMessage(
  summary: Pick<CitizenConversationSummary, 'pendingApprovalClearedAtUtc' | 'pendingMessageApprovalAtUtc'>,
): boolean {
  if (!summary.pendingApprovalClearedAtUtc || !summary.pendingMessageApprovalAtUtc) return false
  return new Date(summary.pendingApprovalClearedAtUtc).getTime()
    >= new Date(summary.pendingMessageApprovalAtUtc).getTime()
}

function conversationHasPendingMessageApprovalQueue(
  conv: Pick<CitizenConversationSummary, 'hasPendingMessageApproval' | 'pendingApprovalClearedAtUtc' | 'pendingMessageApprovalAtUtc'>,
): boolean {
  return Boolean(conv.hasPendingMessageApproval)
    && !isPendingApprovalClearedForCurrentMessage(conv)
}

function whatsappListFilterButtonClass(filter: ConversationListFilter, active: boolean): string {
  if (!active) {
    return 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
  }

  if (filter === 'unread') {
    return 'bg-orange-500 text-white'
  }

  if (filter === 'pendingApproval') {
    return 'bg-red-500 text-white'
  }

  return 'bg-emerald-800 text-white'
}

function ConversationListItem({
  conv,
  selected,
  listFilter,
  onClick,
}: {
  conv: CitizenConversationSummary
  selected: boolean
  listFilter: ConversationListFilter
  onClick: () => void
}) {
  const { i18n, t } = useTranslation()
  const locale = getLocale(i18n.language)
  const usernameOnly = !citizenPhoneOrEmpty(conv.citizenPhone)
  const displayName = conversationListTitle(conv, t('whatsapp.usernameOnly', 'WhatsApp kullanıcısı'))
  const phoneLabel = conversationListPhone(conv)
  const initials = usernameOnly
    ? getInitials(conversationUsername(conv))
    : (conv.citizenName ? getInitials(conv.citizenName) : null)
  const isUrgent = isUrgentConversationPriority(conv.latestTicketPriority)
  const waitingForResponse = isWaitingForConversationResponse(conv)
  const ticketOpen = isConversationTicketOpen(conv)
  const pendingApprovalStatus = conversationHasPendingMessageApprovalQueue(conv)
  const pendingLabelWins = pendingApprovalStatus
    && (!waitingForResponse || listFilter === 'pendingApproval')
  const listTimestamp = conversationListTimestamp(conv)
  const timeLabel = formatWhatsAppConversationListTime(listTimestamp, locale, t)
  const recentTime = isRecentConversationTime(listTimestamp)
  const responseStatus = pendingLabelWins ? (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-semibold text-red-600">
      <span className="size-1.5 rounded-full bg-red-500" aria-hidden="true" />
      {t('whatsapp.listFilter.pendingApproval', 'Mesaj Onayı Bekleyen')}
    </span>
  ) : waitingForResponse ? (
    <span className="inline-flex items-center gap-1 rounded-md bg-orange-50 px-1.5 py-0.5 text-[10px] font-semibold text-orange-700">
      <span className="size-1.5 rounded-full bg-orange-500" aria-hidden="true" />
      {t('whatsapp.waitingForResponse', 'Yanıt bekliyor')}
    </span>
  ) : ticketOpen ? (
    // Arka plan rengi yok — sadece nokta + metin (card #1440).
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
      <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
      {t('whatsapp.ticketOpen', 'Yanıt Verildi')}
    </span>
  ) : !ticketOpen && conv.openTicketCount === 0 && conv.latestTicketStatus ? (
    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
      <Check className="size-3" aria-hidden="true" />
      {t('whatsapp.ticketResolved', 'Çözüldü')}
    </span>
  ) : null
  const showListMetaRow = Boolean(phoneLabel || responseStatus)
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onClick()
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className={`group w-full text-left px-3.5 py-3 border-b border-slate-100 transition-colors ${
        selected
          ? 'bg-emerald-100/90'
          : 'bg-white hover:bg-slate-50/80'
      }`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="relative shrink-0">
          <div className="size-11 rounded-full bg-emerald-200 text-emerald-800 flex items-center justify-center text-sm font-bold">
            {initials ?? <img src="/icons/whatsapp.webp" alt="" className="size-5" aria-hidden="true" />}
          </div>
          {(isUrgent || pendingApprovalStatus || waitingForResponse || ticketOpen) && (
            <span
              className={`absolute -bottom-0.5 -right-0.5 size-3 rounded-full ring-2 ring-white ${
                pendingLabelWins
                  ? 'bg-red-500'
                  : isUrgent || waitingForResponse
                    ? 'bg-orange-400'
                    : 'bg-emerald-500'
              }`}
              aria-hidden="true"
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2 min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <p className="min-w-0 truncate text-[13px] font-semibold text-slate-900">
                {displayName}
              </p>
              {conv.isBlocked ? (
                <span className="shrink-0 rounded border border-red-600 bg-red-600 px-1.5 py-px text-[10px] font-semibold leading-tight text-white">
                  {t('whatsapp.blockedTag', 'Engellenmiş')}
                </span>
              ) : null}
              {isUrgent && (
                <span className="shrink-0 rounded px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide uppercase bg-orange-100 text-orange-700">
                  {t('whatsapp.urgent', 'ACİL')}
                </span>
              )}
            </div>
            <div className="flex flex-col items-end gap-0.5 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className={`text-[11px] font-medium ${recentTime ? 'text-emerald-700' : 'text-slate-400'}`}>
                  {timeLabel}
                </span>
                {conv.unreadCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[1.15rem] h-[1.15rem] px-1 rounded-full bg-emerald-700 text-white text-[10px] font-bold leading-none">
                    {conv.unreadCount}
                  </span>
                )}
              </div>
            </div>
          </div>

          {showListMetaRow ? (
            <div className="mt-0.5 flex min-w-0 items-center justify-between gap-2">
              {phoneLabel ? (
                <p className="min-w-0 truncate text-[11px] font-medium text-slate-500">{phoneLabel}</p>
              ) : <span aria-hidden="true" />}
              <div className="flex shrink-0 items-center gap-1.5">
                {responseStatus ? <div>{responseStatus}</div> : null}
              </div>
            </div>
          ) : null}

          <div className="mt-1.5">
            <ConversationStatusCounts
              compact
              intake={conv.intakeCount}
              inProgress={conv.inProgressCount}
              completed={conv.completedCount}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

type ConversationStatusSummary = Pick<
  CitizenConversationSummary,
  | 'lastMessageDirection'
  | 'openTicketCount'
  | 'latestTicketStatus'
  | 'waitingReplyClearedAtUtc'
  | 'hasPendingMessageApproval'
  | 'pendingMessageApprovalAtUtc'
  | 'pendingApprovalClearedAtUtc'
>

function ConversationHeaderReplyStatus({
  summary,
  lastInboundAt: _lastInboundAt,
  onMarkWaitingReplied,
  onMarkPendingApprovalCleared,
  phoneOnly,
}: {
  summary: ConversationStatusSummary | null | undefined
  /** Son vatandaş inbound — 24s penceresi (#3448); Mesaj Onayı Bekleyen'de buton her zaman görünür (#6ab13e72). */
  lastInboundAt?: string | null
  onMarkWaitingReplied?: () => void
  onMarkPendingApprovalCleared?: () => void
  phoneOnly: boolean
}) {
  const { t } = useTranslation()
  if (!summary) return null
  const waitingForResponse = isWaitingForConversationResponse(summary)
  const hasPendingApprovalQueue = conversationHasPendingMessageApprovalQueue(summary)
  const showPendingApprovalClear = hasPendingApprovalQueue && onMarkPendingApprovalCleared

  if (showPendingApprovalClear) {
    return (
      <button
        type="button"
        className={`whatsapp-mark-waiting-replied shrink-0 font-bold text-emerald-700 hover:text-emerald-800 underline-offset-2 hover:underline ${phoneOnly ? 'text-[12px]' : 'text-[11px]'}`}
        onClick={onMarkPendingApprovalCleared}
      >
        {t('whatsapp.markPendingApprovalCleared', 'Mesaj Onayı/Cevabı Verildi Yap')}
      </button>
    )
  }

  if (waitingForResponse && onMarkWaitingReplied) {
    return (
      <button
        type="button"
        className={`whatsapp-mark-waiting-replied shrink-0 font-bold text-emerald-700 hover:text-emerald-800 underline-offset-2 hover:underline ${phoneOnly ? 'text-[12px]' : 'text-[11px]'}`}
        onClick={onMarkWaitingReplied}
      >
        {t('whatsapp.markWaitingReplied', 'Yanıt Verildi Yap')}
      </button>
    )
  }

  return null
}

function ConversationListPanel({
  conversations,
  filtered,
  loading,
  search,
  onSearchChange,
  listFilter,
  onListFilterChange,
  onOpenBlocked,
  statusFilter,
  onOpenStatusRequests,
  selectedId,
  onSelect,
  conversationPage,
  conversationPageSize,
  onConversationPageChange,
  onConversationPageSizeChange,
  serverPaged = false,
  serverTotalCount = null,
  chipCounts = null,
}: {
  conversations: CitizenConversationSummary[]
  filtered: CitizenConversationSummary[]
  loading: boolean
  search: string
  onSearchChange: (value: string) => void
  listFilter: ConversationListFilter
  onListFilterChange: (value: ConversationListFilter) => void
  onOpenBlocked: () => void
  statusFilter: ConversationStatusFilter
  onOpenStatusRequests: (value: ConversationStatusFilter) => void
  selectedId: string | null
  onSelect: (id: string) => void
  conversationPage: number
  conversationPageSize: number
  onConversationPageChange: (page: number) => void
  onConversationPageSizeChange: (size: number) => void
  serverPaged?: boolean
  serverTotalCount?: number | null
  chipCounts?: Record<string, number> | null
}) {
  const { t } = useTranslation()

  const unreadCount = useMemo(
    () => serverPaged ? (chipCounts?.unread ?? 0) : conversations.filter(c => isWaitingForConversationResponse(c)).length,
    [conversations, serverPaged, chipCounts],
  )
  const pendingApprovalCount = useMemo(
    () => serverPaged ? (chipCounts?.pendingApproval ?? 0) : conversations.filter(c => c.hasPendingMessageApproval).length,
    [conversations, serverPaged, chipCounts],
  )
  const filterOptions: { value: ConversationListFilter; label: string; badge?: number }[] = [
    { value: 'all', label: t('whatsapp.listFilter.all', 'Tümü') },
    { value: 'unread', label: t('whatsapp.listFilter.unread', 'Yanıt bekleyen'), badge: unreadCount || undefined },
    {
      value: 'pendingApproval',
      label: t('whatsapp.listFilter.pendingApproval', 'Mesaj Onayı Bekleyen'),
      badge: pendingApprovalCount || undefined,
    },
  ]

  const totalCounts = useMemo(
    () => serverPaged ? {
      intake: chipCounts?.intake ?? 0,
      inProgress: chipCounts?.inProgress ?? 0,
      completed: chipCounts?.completed ?? 0,
      cancelled: chipCounts?.cancelled ?? 0,
    } : conversations.reduce(
      (acc, conversation) => ({
        intake: acc.intake + (conversation.intakeCount ?? 0),
        inProgress: acc.inProgress + (conversation.inProgressCount ?? 0),
        completed: acc.completed + (conversation.completedCount ?? 0),
        cancelled: acc.cancelled + (conversation.cancelledCount ?? 0),
      }),
      { intake: 0, inProgress: 0, completed: 0, cancelled: 0 },
    ),
    [conversations, serverPaged, chipCounts],
  )

  // Tümü = yalnız üç görünür durumun toplamı; iptal dahil değil (#r473).
  const totalStatusCount = totalCounts.intake + totalCounts.inProgress + totalCounts.completed

  const statusChips: Array<{ value: ConversationStatusFilter; label: string; count: number; className: string }> = [
    { value: 'intake', label: t('whatsapp.intakeCountShort', 'İşleme Alınan'), count: totalCounts.intake, className: 'text-slate-600 hover:bg-slate-200' },
    { value: 'in-progress', label: t('whatsapp.inProgressCount', 'Yapılmakta'), count: totalCounts.inProgress, className: 'text-orange-600 hover:bg-orange-100' },
    { value: 'completed', label: t('whatsapp.completedCount', 'Tamamlandı'), count: totalCounts.completed, className: 'text-emerald-700 hover:bg-emerald-100' },
  ]
  const listTotalCount = serverPaged ? (serverTotalCount ?? 0) : filtered.length
  const totalConversationPages = Math.max(1, Math.ceil(listTotalCount / conversationPageSize))
  const currentConversationPage = Math.min(conversationPage, totalConversationPages)
  const pagedFiltered = useMemo(
    () => serverPaged ? filtered : filtered.slice((currentConversationPage - 1) * conversationPageSize, currentConversationPage * conversationPageSize),
    [currentConversationPage, conversationPageSize, filtered, serverPaged],
  )

  return (
    <div className="flex max-h-[58dvh] w-full shrink-0 flex-col border-b border-[color:var(--color-border)] bg-white shadow-[inset_0_-1px_0_rgba(15,23,42,0.04)] md:max-h-none md:h-full md:min-h-0 md:w-[21.5rem] md:border-b-0 md:border-r md:shadow-[inset_-1px_0_0_rgba(15,23,42,0.04)]">
      <div className="shrink-0 px-4 pt-4 pb-3 space-y-3 border-b border-slate-100">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 min-w-0">
            <h2 className="text-base font-bold text-slate-900">{t('whatsapp.conversationsTitle', 'Mesajlar')}</h2>
            <span className="text-sm font-semibold text-emerald-700">{serverPaged ? (chipCounts?.all ?? conversations.length) : conversations.length}</span>
          </div>
          <button
            type="button"
            onClick={onOpenBlocked}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            aria-label={t('whatsapp.blockedList', 'Engellenenler')}
          >
            <Ban className="size-3.5 text-red-600" aria-hidden="true" />
            {t('whatsapp.blockedList', 'Engellenenler')}
          </button>
        </div>

        <div className="flex items-center gap-x-0.5 overflow-hidden whitespace-nowrap">
          <button
            type="button"
            onClick={() => onOpenStatusRequests('all')}
            className={`shrink-0 rounded-md px-1 py-0.5 text-[10px] font-bold text-slate-900 transition-colors hover:bg-emerald-50 hover:text-emerald-700 hover:ring-1 hover:ring-emerald-200 ${statusFilter === 'all' ? 'bg-slate-100 ring-1 ring-slate-200' : ''}`}
          >
            {t('whatsapp.listFilter.all', 'Tümü')}: {totalStatusCount}
          </button>
          {statusChips.map(chip => (
            <button
              key={chip.value}
              type="button"
              onClick={() => onOpenStatusRequests(chip.value)}
              className={`shrink-0 rounded-md px-0.5 py-0.5 text-[10px] font-bold transition-colors ${chip.className} ${statusFilter === chip.value ? 'bg-slate-100 ring-1 ring-slate-200' : ''}`}
            >
              {chip.label}: {chip.count}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" aria-hidden="true" />
          <DeferredComposerInput
            type="text"
            value={search}
            onChange={value => {
              onConversationPageChange(1)
              onSearchChange(value)
            }}
            placeholder={t('whatsapp.searchPlaceholderExtended', 'Telefon no, vatandaş adı…')}
            className="whatsapp-conversation-search w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600/40"
          />
          {search ? (
            <button
              type="button"
              onClick={() => {
                onConversationPageChange(1)
                onSearchChange('')
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:text-slate-600"
              aria-label={t('common.clear', 'Temizle')}
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>

        <div className="overflow-visible pt-2.5 pr-1">
          <div className="flex items-center gap-2.5">
            {filterOptions.map(option => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onConversationPageChange(1)
                  onListFilterChange(option.value)
                }}
                className={`relative inline-flex h-7 shrink-0 items-center justify-center overflow-visible whitespace-nowrap rounded-full px-1.5 text-xs font-semibold leading-none tracking-tight transition-colors ${
                  whatsappListFilterButtonClass(option.value, listFilter === option.value)
                }`}
              >
                {option.label}
                {option.badge != null && option.badge > 0 ? (
                  <span className="absolute -right-2 -top-2.5 z-10 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none tabular-nums text-white">
                    {option.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 className="size-5 animate-spin text-[color:var(--color-primary)]" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-sm text-[color:var(--color-muted-foreground)] mt-8 px-4">
            {t('whatsapp.empty')}
          </p>
        ) : (
          pagedFiltered.map(conv => (
            <ConversationListItem
              key={conv.citizenConversationId}
              conv={conv}
              selected={conv.citizenConversationId === selectedId}
              listFilter={listFilter}
              onClick={() => onSelect(conv.citizenConversationId)}
            />
          ))
        )}
      </div>
      <TablePagination
        totalCount={listTotalCount}
        pageSize={conversationPageSize}
        currentPage={currentConversationPage}
        onPageSizeChange={size => {
          onConversationPageSizeChange(size)
          onConversationPageChange(1)
        }}
        onPageChange={onConversationPageChange}
        pageSizeOptions={[10, 25, 50]}
        className="whatsapp-conversation-pagination"
      />
    </div>
  )
}

// ─── right panel: conversation detail ────────────────────────────────────────

type ConversationProfileDraft = {
  citizenName: string
  citizenPhone: string
  label: string
  neighborhood: string
  street: string
  streetNo: string
  openAddress: string
}

function createProfileDraft(detail: CitizenConversationDetail | null, fallbackPhone?: string | null, fallbackName?: string | null): ConversationProfileDraft {
  return {
    citizenName: detail?.citizenName ?? fallbackName ?? '',
    citizenPhone: citizenPhoneOrEmpty(detail?.citizenPhone ?? fallbackPhone),
    label: detail?.label ?? '',
    neighborhood: detail?.neighborhood ?? '',
    street: detail?.street ?? '',
    streetNo: detail?.streetNo ?? '',
    openAddress: detail?.openAddress ?? '',
  }
}

function operatorLockHoverTitle(lockerDisplayName: string | null | undefined, t: TFunction): string | undefined {
  const name = lockerDisplayName?.trim()
  if (!name) return undefined
  return t('whatsapp.lockedByPerson', 'Kilitleyen: {{name}}', { name })
}

function OperatorLockHoverTip({
  text,
  placement,
  children,
  blocked = true,
  delayMs = 0,
}: {
  text?: string
  placement: 'up' | 'down'
  children: ReactNode
  /** Kilit engelinde imleç yasak; gönder ipucunda el. */
  blocked?: boolean
  /** Mesaj Gönder, Onaylayan Personel ile aynı 250ms (#4163). */
  delayMs?: number
}) {
  const anchorRef = useRef<HTMLSpanElement>(null)
  const timerRef = useRef<number | null>(null)
  const [open, setOpen] = useState(false)
  const [box, setBox] = useState<{ top: number; left: number } | null>(null)

  useEffect(() => () => {
    if (timerRef.current != null) window.clearTimeout(timerRef.current)
  }, [])

  useLayoutEffect(() => {
    if (!open) return
    const el = anchorRef.current
    if (!el) return
    const place = () => {
      const rect = el.getBoundingClientRect()
      setBox({
        top: placement === 'up' ? rect.top : rect.bottom,
        left: rect.left + rect.width / 2,
      })
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [open, placement])

  if (!text) return <>{children}</>

  return (
    <span
      ref={anchorRef}
      className={`relative z-[70] inline-flex max-w-full ${blocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      onMouseEnter={() => {
        if (timerRef.current != null) window.clearTimeout(timerRef.current)
        if (delayMs > 0) timerRef.current = window.setTimeout(() => setOpen(true), delayMs)
        else setOpen(true)
      }}
      onMouseLeave={() => {
        if (timerRef.current != null) window.clearTimeout(timerRef.current)
        timerRef.current = null
        setOpen(false)
        setBox(null)
      }}
    >
      {children}
      {open && box ? createPortal(
        <span
          className="pointer-events-none fixed z-[10060] whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white shadow-lg"
          style={{
            top: box.top,
            left: box.left,
            transform: placement === 'up' ? 'translate(-50%, calc(-100% - 4px))' : 'translate(-50%, 4px)',
          }}
        >
          {text}
        </span>,
        document.body,
      ) : null}
    </span>
  )
}

function OperatorLockControl({
  locked,
  canReleaseLock,
  lockerDisplayName,
  onToggle,
  t,
}: {
  locked: boolean
  canReleaseLock: boolean
  lockerDisplayName: string | null | undefined
  onToggle: () => void
  t: TFunction
}) {
  const blocked = locked && !canReleaseLock
  const baseClass = 'inline-flex shrink-0 items-center gap-1 rounded-full border px-3.5 py-0.5 text-[10px] font-semibold'
  const colorClass = locked
    ? (canReleaseLock
      ? 'border-emerald-500 bg-emerald-600 text-white hover:bg-emerald-700'
      : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400')
    : 'border-red-400 bg-red-600 text-white hover:bg-red-700'
  const hoverTitle = blocked ? operatorLockHoverTitle(lockerDisplayName, t) : undefined

  return (
    <OperatorLockHoverTip text={hoverTitle} placement="down">
      <button
        type="button"
        className={`${baseClass} ${colorClass}${blocked ? ' pointer-events-none' : ''}`}
        disabled={blocked}
        onClick={() => { if (!blocked) onToggle() }}
      >
        <Lock className="size-3" aria-hidden="true" />
        {locked ? t('whatsapp.operatorUnlock', 'Kilidi Aç') : t('whatsapp.operatorLock', 'Kilitle')}
      </button>
    </OperatorLockHoverTip>
  )
}

function OperatorLockBlockedOverlay({
  active,
  lockerDisplayName,
  children,
  t,
  tooltip,
}: {
  active: boolean
  lockerDisplayName: string | null | undefined
  children: ReactNode
  t: TFunction
  /** Kilidi açamayan kullanıcı: gönder yukarı, Talep Oluştur aşağı. */
  tooltip?: 'up' | 'down'
}) {
  if (!active) return <>{children}</>
  const hoverTitle = tooltip ? operatorLockHoverTitle(lockerDisplayName, t) : undefined
  return (
    <OperatorLockHoverTip text={hoverTitle} placement={tooltip === 'up' ? 'up' : 'down'}>
      {children}
    </OperatorLockHoverTip>
  )
}

function UserIdPhoneField({
  draftPhone,
  onDraftChange,
}: {
  draftPhone: string
  onDraftChange: (patch: Partial<ConversationProfileDraft>) => void
}) {
  // Görünen hane, kayıtlı numaradan her tuşta çözülmez. Yarım TR numarası (532…)
  // ülke kodu sanılıp gruplama bozuluyordu; yabancı kodda basılan rakam kayboluyordu.
  const initial = splitCitizenPhone(draftPhone)
  const [phoneCountryIso, setPhoneCountryIso] = useState(
    citizenPhoneOrEmpty(draftPhone) ? initial.iso : DEFAULT_PHONE_COUNTRY_ISO,
  )
  const [national, setNational] = useState(citizenPhoneOrEmpty(draftPhone) ? initial.national : '')
  const storeNational = (iso: string, nextNational: string) => {
    setNational(nextNational)
    onDraftChange({ citizenPhone: nextNational ? composeStoredCitizenPhone(iso, nextNational) : '' })
  }
  return (
    <div className="flex items-center gap-1.5">
      <CountryCallingCodeSelect
        className="w-[6.35rem] shrink-0"
        value={phoneCountryIso}
        onChange={iso => {
          setPhoneCountryIso(iso)
          setNational('')
          onDraftChange({ citizenPhone: '' })
        }}
      />
      <input
        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none transition placeholder:text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        value={phoneCountryIso === 'TR' ? formatTrNationalGrouped(national) : national}
        inputMode="numeric"
        pattern={phoneCountryIso === 'TR' ? '[0-9 ]*' : '[0-9]*'}
        maxLength={phoneCountryIso === 'TR' ? 13 : getPhoneNsnLength(phoneCountryIso).max}
        placeholder={phoneCountryIso === 'TR' ? '5XX XXX XX XX' : ''}
        onChange={event => {
          const nsn = getPhoneNsnLength(phoneCountryIso)
          if (phoneCountryIso === 'TR') {
            const pasted = tryParsePastedCitizenPhone('TR', event.target.value)
            if (pasted) {
              setPhoneCountryIso(pasted.iso)
              storeNational(pasted.iso, pasted.national)
              return
            }
            storeNational('TR', sanitizeMobilePhoneInput(event.target.value, national, nsn.max))
            return
          }
          storeNational(
            phoneCountryIso,
            sanitizeForeignNationalInput(
              event.target.value,
              getCountryCallingCode(phoneCountryIso).dial,
              nsn.max,
            ),
          )
        }}
      />
    </div>
  )
}

function ConversationProfilePanel({
  detail,
  draft,
  saving,
  onDraftChange,
  onSave,
  onCreateRequest,
  canCreateRequest,
  knownPhone,
  knownUsername,
  conversationId,
}: {
  detail: CitizenConversationDetail | null
  draft: ConversationProfileDraft
  saving: boolean
  onDraftChange: (patch: Partial<ConversationProfileDraft>) => void
  onSave: () => void
  onCreateRequest?: () => void
  canCreateRequest?: boolean
  /** Liste özeti. Detay gelene kadar telefon kutusu modu değişmesin (#6acf5780). */
  knownPhone?: string | null
  knownUsername?: string | null
  conversationId: string
}) {
  const { t } = useTranslation()
  const districtId = useMunicipalityDistrictId()
  const neighborhoods = useMemo(() => getNeighborhoodsForDistrict(districtId), [districtId])
  const neighborhoodOptions = useMemo(() => stringListSelectOptions(neighborhoods), [neighborhoods])
  const hasNeighborhood = draft.neighborhood.trim().length > 0
  const neighborhoodFieldRef = useRef<HTMLDivElement>(null)
  const phoneEntryRequired = !citizenPhoneOrEmpty(detail?.citizenPhone ?? knownPhone)
  const usernameValue = (detail?.whatsAppUsername ?? knownUsername)?.trim() || '-'
  const phoneMissing = phoneEntryRequired && !looksLikePhone(draft.citizenPhone)
  const createLocked = Boolean(detail && !canCreateRequest && detail.operatorLockedByUserId)
  const [neighborhoodMenuWidth, setNeighborhoodMenuWidth] = useState(0)

  useLayoutEffect(() => {
    const el = neighborhoodFieldRef.current
    if (!el) return
    const sync = () => setNeighborhoodMenuWidth(Math.round(el.getBoundingClientRect().width))
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const fieldClass = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'
  const disabledFieldClass = `${fieldClass} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`
  const labelClass = 'text-[10px] font-bold uppercase tracking-wide text-slate-500'

  return (
    <aside className="whatsapp-conversation-profile-panel hidden min-h-0 w-72 shrink-0 flex-col overflow-hidden rounded-tr-xl border-l border-slate-200 bg-slate-50/80 lg:flex">
      <div
        className="flex justify-center rounded-t-xl border-b border-slate-200 p-4"
        style={{ background: 'linear-gradient(135deg, var(--color-header-from), var(--color-header-to))' }}
      >
        <OperatorLockBlockedOverlay
          active={createLocked}
          lockerDisplayName={detail?.operatorLockedByDisplayName}
          tooltip="down"
          t={t}
        >
          <OperatorLockHoverTip
            text={phoneMissing && !createLocked
              ? t('whatsapp.citizenPhoneRequired', 'Vatandaşın telefon numarası zorunludur.')
              : undefined}
            placement="down"
            blocked
          >
            <button
              type="button"
              onClick={onCreateRequest}
              disabled={!detail || !canCreateRequest || phoneMissing}
              className={`inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50${createLocked || phoneMissing ? ' pointer-events-none' : ''}`}
            >
              <ClipboardPlus className="size-4" aria-hidden="true" />
              {t('nav.createRequest', 'Talep Oluştur')}
            </button>
          </OperatorLockHoverTip>
        </OperatorLockBlockedOverlay>
      </div>

      <div className="overflow-y-auto p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900">{t('whatsapp.citizenProfile', 'Vatandaş Bilgileri')}</h3>
          <button
            type="button"
            onClick={onSave}
            disabled={saving || !detail}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#007985] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#006570] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
            {t('common.save', 'Kaydet')}
          </button>
        </div>

        <div className="space-y-3">
        <label className="block space-y-1">
          <span className={labelClass}>{t('whatsapp.citizenName', 'Vatandaş Adı')}</span>
          <DeferredComposerInput
            className={fieldClass}
            maxLength={50}
            value={draft.citizenName}
            placeholder={t('settings.citizen.citizenNamePlaceholder', 'Vatandaş adı')}
            onChange={value => onDraftChange({ citizenName: value })}
            onBlur={event => onDraftChange({ citizenName: normalizeTitleCaseField(event.target.value) ?? '' })}
          />
        </label>
        <label className="block space-y-1">
          <span className={labelClass}>
            {t('whatsapp.phoneNumber', 'Telefon No')}
            {phoneEntryRequired ? <span className="text-red-500"> *</span> : null}
          </span>
          {phoneEntryRequired ? (
            <UserIdPhoneField
              key={conversationId}
              draftPhone={draft.citizenPhone}
              onDraftChange={onDraftChange}
            />
          ) : (
            <input className={disabledFieldClass} value={formatPhone(draft.citizenPhone)} readOnly disabled />
          )}
        </label>
        <label className="block space-y-1">
          <span className={`${labelClass} block text-left`}>{t('whatsapp.username', 'WhatsApp Kullanıcı Adı')}</span>
          <input className={`${disabledFieldClass} text-left`} value={usernameValue} readOnly disabled />
        </label>
        {/* Mahalle başlığı tıklanınca dropdown açılmasın — label yerine div (#6a75b6c1). */}
        <div ref={neighborhoodFieldRef} className="block space-y-1">
          <span className={labelClass}>
            {t('address.neighborhood', 'Mahalle')}
            {hasNeighborhood ? <span className="text-red-500"> *</span> : null}
          </span>
          <SingleSelectDropdown
            searchable
            clearable
            options={neighborhoodOptions}
            value={draft.neighborhood}
            onChange={neighborhood => onDraftChange(neighborhood
              ? { neighborhood, street: '', streetNo: '' }
              : { neighborhood: '', street: '', streetNo: '', openAddress: '' })}
            placeholder={t('address.neighborhoodPlaceholder', 'Mahalle seçin')}
            menuScrollClassName="whatsapp-neighborhood-menu-scroll"
            menuClassName="whatsapp-neighborhood-menu-scroll"
            matchTriggerWidth
          />
        </div>
        <CbsStreetNoDropdowns
          neighborhood={draft.neighborhood}
          street={draft.street}
          streetNo={draft.streetNo}
          required={hasNeighborhood}
          labelClassName={labelClass}
          className="address-street-no-row grid grid-cols-[minmax(0,1.0125fr)_5.68rem] gap-2"
          streetNoColumnClassName="lg:w-[5.68rem] lg:min-w-[5.68rem] lg:max-w-[5.68rem]"
          menuScrollClassName="whatsapp-neighborhood-menu-scroll"
          menuClassName="whatsapp-neighborhood-menu-scroll"
          matchTriggerWidth
          streetMenuWidth={neighborhoodMenuWidth || undefined}
          streetMenuWidthExtraPx={0}
          streetNoMenuWidthExtraPx={72}
          streetNoMenuExpand="left"
          streetPlaceholder={t('common.selectPlaceholder', 'Seçiniz')}
          streetNoPlaceholder={t('common.selectPlaceholder', 'Seçiniz')}
          onStreetChange={street => onDraftChange({ street })}
          onStreetNoChange={streetNo => onDraftChange({ streetNo })}
        />
        <label className="block space-y-1">
          <span className={labelClass}>
            {t('address.openAddressLabel', 'Adres Tarifi')}
            {hasNeighborhood ? (
              <span className="ml-1 text-[10px] font-normal normal-case tracking-normal text-slate-400">{t('address.openAddressMaxHint', '(max 400 karakter)')}</span>
            ) : null}
          </span>
          <DeferredComposerTextarea
            rows={4}
            className={`${disabledFieldClass} min-h-[6rem] resize-none`}
            maxLength={ADDRESS_OPEN_ADDRESS_MAX_LENGTH}
            value={draft.openAddress}
            onChange={value => onDraftChange({ openAddress: value })}
            onBlur={event => onDraftChange({ openAddress: normalizeTitleCaseField(event.target.value) ?? '' })}
            disabled={!hasNeighborhood}
          />
        </label>
        </div>
      </div>
    </aside>
  )
}

function ConversationDetail({
  conversationId,
  citizenName,
  citizenPhone,
  citizenUsername,
  statusSummary,
  userQuickReplies,
  onUserQuickRepliesChanged,
  anchorAtUtc,
  anchorSocialMessageId,
  refreshSignal,
  onReadMarked,
  onOpenCreateRequest,
  onToggleBlocked,
  onOpenViewRequests,
  onProfileSaved,
  onOutboundSent,
  onVisibleEntryAt,
  onMarkWaitingReplied,
  onMarkPendingApprovalCleared,
  onToggleOperatorLock,
  lockedByUserId = null,
  lockedByDisplayName = null,
}: {
  conversationId: string
  citizenName?: string | null
  citizenPhone?: string | null
  citizenUsername?: string | null
  statusSummary?: ConversationStatusSummary | null
  userQuickReplies: UserQuickReplyTemplate[]
  onUserQuickRepliesChanged: () => void
  anchorAtUtc?: string | null
  anchorSocialMessageId?: string | null
  /** Dışarıdan tetiklenen sessiz yenileme (SignalR/yeniden bağlanma/talep oluşturma) —
   *  konuşma tamamen yeniden mount edilmeden mevcut sohbeti sessizce tazeler (card #1493). */
  refreshSignal?: number
  onReadMarked?: () => void
  onOpenCreateRequest: (
    socialMessageId?: string,
    options?: { hasExistingRequest?: boolean; citizenName?: string | null; citizenPhone?: string | null },
  ) => void
  onToggleBlocked?: (nextBlocked: boolean, reason?: string | null) => void
  onOpenViewRequests: (citizenPhone: string) => void
  onProfileSaved: () => void
  /** Vatandaşa giden yanıt sonrası liste/rozet anında güncellenir (card #6a6b6ec6). */
  onOutboundSent?: () => void
  /** Açık konuşmadaki son görünen balonun (gelen veya giden) saati listeyi de günceller. */
  onVisibleEntryAt?: (displayAt: string) => void
  /** Konuşmayı yanıt verildi olarak işaretle (#3403 / #6a6bab12). */
  onMarkWaitingReplied?: () => void
  /** Mesaj Onayı Bekleyen listesinden manuel çıkar (#3446). */
  onMarkPendingApprovalCleared?: () => void
  onToggleOperatorLock?: (nextLocked: boolean) => void | Promise<void>
  /** Liste satırındaki kilit; detay gelmeden buton hemen Kilidi Aç olur (#4158). */
  lockedByUserId?: string | null
  lockedByDisplayName?: string | null
}) {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const blockReasonRef = useRef('')
  const locale = getLocale(i18n.language)
  const dayLabel = (iso: string) => formatConversationDayDivider(iso, locale, t)
  // Beklemedeki mesajı yalnızca Vatandaş Operatörü (veya SystemAdmin) iletebilir — card #1091.
  const canSendPending = user?.role === 'Operator' || user?.role === 'SystemAdmin'
  const pendingSenderLabel = formatStaffSenderLabel(user?.departmentName, user?.displayName)
  const [detail, setDetail] = useState<CitizenConversationDetail | null>(null)
  const [reviewMenuMatchTrigger, setReviewMenuMatchTrigger] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches,
  )
  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1023px)')
    const sync = () => setReviewMenuMatchTrigger(mediaQuery.matches)
    sync()
    mediaQuery.addEventListener('change', sync)
    return () => mediaQuery.removeEventListener('change', sync)
  }, [])
  const [loading, setLoading] = useState(true)
  const [replyText, setReplyText] = useState('')
  const replyTextRef = useRef('')
  const [replyHasText, setReplyHasText] = useState(false)
  // Yazı ref'te durduğu için replyText çoğu zaman ''. Gönderince kutu ancak bu anahtar
  // artınca yeniden kurulup boşalır (#4170).
  const [composerResetKey, setComposerResetKey] = useState(0)
  const rememberReplyText = (value: string) => {
    replyTextRef.current = value
    const has = value.trim().length > 0
    setReplyHasText(current => (current === has ? current : has))
  }
  const [selectedMetaTemplate, setSelectedMetaTemplate] = useState<{ name: string; language: string; templateId?: string } | null>(null)
  const [sendingPendingId, setSendingPendingId] = useState<string | null>(null)
  const [suppressedPendingEntryIds, setSuppressedPendingEntryIds] = useState<Set<string>>(() => new Set())
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null)
  const [sending, setSending] = useState(false)
  const [reviewDepartmentId, setReviewDepartmentId] = useState('')
  const [sendingDepartmentReview, setSendingDepartmentReview] = useState(false)
  const [chatSearch, setChatSearch] = useState('')
  const [showChatSearch, setShowChatSearch] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileDraft, setProfileDraft] = useState<ConversationProfileDraft>(() => createProfileDraft(null, citizenPhone, citizenName))
  const profileDraftRef = useRef(profileDraft)
  const profileDirtyRef = useRef(false)
  const [profileSaving, setProfileSaving] = useState(false)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [pendingFileEditing, setPendingFileEditing] = useState(false)
  const [pendingFilePreviewUrl, setPendingFilePreviewUrl] = useState<string | null>(null)
  const pendingFileClock = useMemo(
    () => (pendingFile ? formatConversationMessageTime(new Date().toISOString(), locale, t) : ''),
    [pendingFile, locale, t],
  )
  const fileInputRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [highlightEntryIndex, setHighlightEntryIndex] = useState<number | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [isPinnedToBottom, setIsPinnedToBottom] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)
  const entryRefs = useRef<Map<number, HTMLDivElement>>(new Map())
  const anchorAppliedRef = useRef(false)
  // Component artık konuşma değişince remount olmuyor; bu yüzden gecikmiş bir fetch/gönderim
  // yanıtı geldiğinde hâlâ o an ekranda gösterilen konuşmaya mı ait olduğunu buradan kontrol
  // ederiz — aksi halde eski konuşmanın verisi yanlışlıkla yeni açık konuşmanın üzerine yazılır.
  const latestConversationIdRef = useRef(conversationId)
  const composerBusyRef = useRef(false)
  const composerBusyTimerRef = useRef<number | null>(null)
  const markComposerBusy = useCallback(() => {
    composerBusyRef.current = true
    if (composerBusyTimerRef.current) window.clearTimeout(composerBusyTimerRef.current)
    composerBusyTimerRef.current = window.setTimeout(() => {
      composerBusyRef.current = false
      composerBusyTimerRef.current = null
    }, 2500)
  }, [])
  const handleComposerEngaged = useCallback(() => {
    markComposerBusy()
    void api.markConversationRead(conversationId)
      .then(() => onReadMarked?.())
      .catch(() => onReadMarked?.())
    window.dispatchEvent(new CustomEvent('ccc:whatsapp-composer-engaged', {
      detail: {
        citizenConversationId: conversationId,
        citizenPhone: citizenPhone ?? detail?.citizenPhone ?? '',
      },
    }))
  }, [conversationId, citizenPhone, detail?.citizenPhone, markComposerBusy, onReadMarked])
  useEffect(() => {
    latestConversationIdRef.current = conversationId
  })

  useEffect(() => {
    profileDirtyRef.current = false
    const next = createProfileDraft(null, citizenPhone, citizenName)
    profileDraftRef.current = next
    setProfileDraft(next)
    // Konuşma değişince adresi sıfırla — önceki numaranın mahalle/cadde/no'su sızmasın (#3553).
    // citizenName/citizenPhone deps yok: liste yenilemesi taslağı silmesin (#2513).
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional
  }, [conversationId])

  useEffect(() => {
    if (!detail || detail.citizenConversationId !== conversationId || profileDirtyRef.current) return
    setProfileDraft(current => {
      const fromServer = createProfileDraft(detail)
      // Aynı konuşmada sunucu boş dönerse (talep oluşturma) dolu yerel taslağı silme (#3246).
      const next: ConversationProfileDraft = {
        citizenName: fromServer.citizenName || current.citizenName,
        citizenPhone: fromServer.citizenPhone || current.citizenPhone,
        label: fromServer.label || current.label,
        neighborhood: fromServer.neighborhood || current.neighborhood,
        street: fromServer.street || current.street,
        streetNo: fromServer.streetNo || current.streetNo,
        openAddress: fromServer.openAddress || current.openAddress,
      }
      profileDraftRef.current = next
      return next
    })
  }, [detail, conversationId])

  useEffect(() => {
    if (!detail || detail.citizenConversationId !== conversationId) return
    const displayAt = latestVisibleEntryDisplayAt(detail.timeline)
    if (displayAt) onVisibleEntryAt?.(displayAt)
  }, [detail, conversationId, onVisibleEntryAt])

  const updatePinnedToBottom = useCallback(() => {
    const container = scrollContainerRef.current
    if (!container) return
    const distanceFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight
    setIsPinnedToBottom(distanceFromBottom <= 80)
  }, [])

  const loadDetail = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.getCitizenConversationDetail(conversationId)
      if (latestConversationIdRef.current !== conversationId) return
      setDetail(data)
    } catch {
      if (latestConversationIdRef.current === conversationId) setDetail(null)
    } finally {
      if (latestConversationIdRef.current === conversationId) setLoading(false)
    }
  }, [conversationId])

  const refreshDetail = useCallback(async () => {
    try {
      const data = await api.getCitizenConversationDetail(conversationId)
      if (latestConversationIdRef.current !== conversationId) return
      setDetail(data)
      if (data.unreadCount > 0) {
        await api.markConversationRead(conversationId)
        if (latestConversationIdRef.current === conversationId) onReadMarked?.()
      }
    } catch {
      // Keep the current timeline visible if a background refresh fails.
    }
  }, [conversationId, onReadMarked])

  useEffect(() => {
    void loadDetail()
    // Mark as read when conversation is opened
    api.markConversationRead(conversationId)
      .then(() => {
        if (latestConversationIdRef.current === conversationId) onReadMarked?.()
      })
      .catch(() => {})
  }, [conversationId, loadDetail, onReadMarked])

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (composerBusyRef.current) return
      void refreshDetail()
    }, 8000)
    return () => window.clearInterval(intervalId)
  }, [refreshDetail])

  useEffect(() => {
    if (!detail || suppressedPendingEntryIds.size === 0) return
    const settledIds = new Set(
      detail.timeline
        .filter(entry => entry.direction === 'Outbound'
          && entry.deliveryStatus
          && entry.deliveryStatus !== 'Pending'
          && entry.deliveryStatus !== 'Failed')
        .map(entry => entry.entryId),
    )
    if (settledIds.size === 0) return
    setSuppressedPendingEntryIds(prev => {
      const next = new Set(prev)
      let changed = false
      for (const entryId of settledIds) {
        if (next.delete(entryId)) changed = true
      }
      return changed ? next : prev
    })
  }, [detail, suppressedPendingEntryIds.size])

  // Konuşma değişince taslak/seçim sıfırlanır; detay silinmez — aksi halde gri iskelet
  // ve panel zıplaması oluşur (#3246). Eski timeline activeDetail ile gizlenir.
  useEffect(() => {
    setReplyText('')
    setChatSearch('')
    setShowChatSearch(false)
    setMenuOpen(false)
    setConfirmDialog(null)
    setSendingPendingId(null)
    setSuppressedPendingEntryIds(new Set())
    setSending(false)
    setProfileSaving(false)
    setHighlightEntryIndex(null)
  }, [conversationId])

  useEffect(() => {
    anchorAppliedRef.current = false
    entryRefs.current.clear()
    setIsPinnedToBottom(true)
  }, [conversationId, anchorAtUtc, anchorSocialMessageId])

  // Dış tetikleyiciler (SignalR mesajı, yeniden bağlanma, talep oluşturma) artık konuşmayı
  // yeniden mount etmek yerine mevcut ekranı bozmadan sessizce tazeler.
  const previousRefreshSignalRef = useRef(refreshSignal)
  useEffect(() => {
    if (previousRefreshSignalRef.current === refreshSignal) return
    previousRefreshSignalRef.current = refreshSignal
    void refreshDetail()
  }, [refreshSignal, refreshDetail])

  useLayoutEffect(() => {
    if (loading || !detail || detail.timeline.length === 0) return

    if (anchorAtUtc && !anchorAppliedRef.current) {
      const targetIndex = findClosestTimelineEntryIndex(detail.timeline, anchorAtUtc, anchorSocialMessageId)
      const targetElement = entryRefs.current.get(targetIndex)
      if (targetElement) {
        anchorAppliedRef.current = true
        window.setTimeout(() => {
          targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
          setHighlightEntryIndex(targetIndex)
          window.setTimeout(() => setHighlightEntryIndex(null), 2500)
        }, 50)
        return
      }
    }

    if (!anchorAtUtc && isPinnedToBottom) {
      // Görünür kaydırma animasyonu olmadan doğrudan son mesaj konumunda aç (card #1349);
      // ilk açılışta medya yüklendikçe içerik uzadığı için kısa bir süre dibe sabitlenir.
      const firstOpen = !anchorAppliedRef.current
      anchorAppliedRef.current = true
      const pinToBottom = () => {
        const el = scrollContainerRef.current
        if (el) el.scrollTop = el.scrollHeight
      }
      pinToBottom()
      if (firstOpen) {
        const startedAt = performance.now()
        let raf = window.requestAnimationFrame(function tick() {
          pinToBottom()
          if (performance.now() - startedAt < 800) raf = window.requestAnimationFrame(tick)
        })
        return () => window.cancelAnimationFrame(raf)
      }
    }
  }, [anchorAtUtc, anchorSocialMessageId, detail, isPinnedToBottom, loading])

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [menuOpen])

  useEffect(() => {
    if (!pendingFile) {
      setPendingFilePreviewUrl(null)
      return
    }

    const objectUrl = URL.createObjectURL(pendingFile)
    setPendingFilePreviewUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [pendingFile])

  const handleSend = async () => {
    const text = replyTextRef.current.trim()
    if ((!text && !pendingFile) || sending || !detail || operatorLocked) return

    const usingMetaTemplate = Boolean(selectedMetaTemplate)
    if (!isWhatsApp24hWindowOpen(detail.lastInboundAt ?? null) && !usingMetaTemplate) {
      setConfirmDialog({
        title: 'Meta Onaylı Şablon Mesajı',
        titleDivider: true,
        message: '24 saat geçtikten sonra vatandaş yeniden mesaj atmadıysa, sadece onaylanmış mesaj şablonu kullanarak konuşmayı yeniden başlatabilirsiniz.',
        hideCancel: true,
        confirmLabel: 'Çıkış',
        onConfirm: () => {},
      })
      return
    }

    const replySocialMessageId = pickReplySocialMessageId(detail)
    if (!replySocialMessageId) return

    const sendImmediately = canSendPending && (isWhatsApp24hWindowOpen(detail.lastInboundAt ?? null) || usingMetaTemplate)
    const sentForConversationId = conversationId
    setSending(true)
    try {
      if (pendingFile) {
        await api.replySocialMessageAttachment(
          replySocialMessageId,
          pendingFile,
          text,
          sendImmediately,
        )
      } else {
        await api.replySocialMessage(
          replySocialMessageId,
          text,
          sendImmediately,
          selectedMetaTemplate
            ? {
                whatsAppTemplateId: selectedMetaTemplate.templateId,
                whatsAppTemplateName: selectedMetaTemplate.name,
                whatsAppTemplateLanguage: selectedMetaTemplate.language,
              }
            : undefined,
        )
      }
      if (latestConversationIdRef.current === sentForConversationId) {
        rememberReplyText('')
        setReplyText('')
        setComposerResetKey(current => current + 1)
        setSelectedMetaTemplate(null)
        setPendingFile(null)
        setPendingFileEditing(false)
        setIsPinnedToBottom(true)
      }
      onOutboundSent?.()
      await refreshDetail()
    } finally {
      if (latestConversationIdRef.current === sentForConversationId) setSending(false)
    }
  }

  const handleProfileSave = async () => {
    if (!detail || profileSaving || detail.citizenConversationId !== conversationId) return false
    const savedForConversationId = conversationId
    const active = document.activeElement
    if (active instanceof HTMLElement) active.blur()
    // Blur + deferred input commit tamamlansın diye iki kare beklenir (#3391).
    await new Promise<void>(resolve => {
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()))
    })
    if (latestConversationIdRef.current !== savedForConversationId) return false
    const draft = profileDraftRef.current
    if (draft.neighborhood.trim() && !draft.street.trim()) {
      window.alert(t('address.streetRequired', 'Mahalle seçildiğinde Cadde / Sokak zorunludur.'))
      return false
    }
    if (draft.neighborhood.trim() && !draft.streetNo.trim()) {
      window.alert(t('address.streetNoRequired', 'Mahalle seçildiğinde No zorunludur.'))
      return false
    }
    const savedDraft: ConversationProfileDraft = {
      citizenName: normalizeTitleCaseField(draft.citizenName) ?? '',
      citizenPhone: draft.citizenPhone,
      label: normalizeTitleCaseField(draft.label) ?? '',
      neighborhood: normalizeTitleCaseField(draft.neighborhood) ?? '',
      street: normalizeTitleCaseField(draft.street) ?? '',
      streetNo: draft.streetNo.trim(),
      openAddress: normalizeTitleCaseField(draft.openAddress) ?? '',
    }
    setProfileSaving(true)
    try {
      await api.updateCitizenConversationProfile(savedForConversationId, {
        citizenName: savedDraft.citizenName,
        citizenPhone: citizenPhoneOrEmpty(savedDraft.citizenPhone) || null,
        neighborhood: savedDraft.neighborhood,
        street: savedDraft.street,
        streetNo: savedDraft.streetNo,
        openAddress: savedDraft.openAddress,
        allowClear: true,
      })
      profileDraftRef.current = savedDraft
      setProfileDraft(savedDraft)
      profileDirtyRef.current = true
      await refreshDetail()
      profileDirtyRef.current = false
      onProfileSaved()
      emitPageToast(t('common.saveSuccess', 'Kaydedildi.'), 'success')
      return true
    } catch (err) {
      emitPageToast(err instanceof Error ? err.message : t('errors.genericSaveFailed', 'Kaydedilemedi.'), 'error')
      return false
    } finally {
      if (latestConversationIdRef.current === savedForConversationId) setProfileSaving(false)
    }
  }

  const doSendPending = async (entry: CitizenConversationTimelineEntry) => {
    if (sendingPendingId) return
    const sentForConversationId = conversationId
    setSendingPendingId(entry.entryId)
    try {
      await api.sendPendingConversationEntry(entry.socialMessageId, entry.entryId)
      if (latestConversationIdRef.current === sentForConversationId) setIsPinnedToBottom(true)
      onOutboundSent?.()
      await refreshDetail()
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      if (message.toLocaleLowerCase('tr').includes(DUPLICATE_PENDING_SEND_ERROR_SNIPPET)) {
        await refreshDetail()
        setSuppressedPendingEntryIds(prev => new Set(prev).add(entry.entryId))
      } else {
        emitPageToast(message || t('common.error', 'Hata oluştu.'), 'error')
      }
    } finally {
      if (latestConversationIdRef.current === sentForConversationId) setSendingPendingId(null)
    }
  }

  const showReEngagementWarningDialog = () => {
    setConfirmDialog({
      title: t('whatsapp.reEngagementWarningTitle', 'Meta şablon mesajı gerekli'),
      titleDivider: true,
      message: WHATSAPP_RE_ENGAGEMENT_WARNING,
      hideCancel: true,
      confirmLabel: t('common.close', 'Kapat'),
      variant: 'destructive',
      onConfirm: () => {},
    })
  }

  const handleSendPending = (entry: CitizenConversationTimelineEntry) => {
    if (!windowOpen) {
      showReEngagementWarningDialog()
      return
    }
    setConfirmDialog({
      title: t('whatsapp.sendPendingConfirmTitle', 'Mesajı Gönder'),
      titleDivider: true,
      message: t('whatsapp.sendPendingConfirmMessage', 'Bu mesaj vatandaşa WhatsApp üzerinden iletilecek. Onaylıyor musunuz?'),
      confirmLabel: t('whatsapp.sendPendingMessage', 'Mesajı Gönder'),
      variant: 'success',
      onConfirm: () => doSendPending(entry),
    })
  }

  const handleEditPending = async (entry: CitizenConversationTimelineEntry, content: string) => {
    await api.editPendingConversationEntry(entry.socialMessageId, entry.entryId, content)
    await refreshDetail()
  }

  const handleSendDepartmentReview = async (departmentId: string) => {
    if (!departmentId || sendingDepartmentReview) return
    setSendingDepartmentReview(true)
    try {
      await api.sendCitizenConversationForDepartmentReview(conversationId, departmentId)
      await refreshDetail()
      emitPageToast(t('whatsapp.departmentReviewSent', 'Mesaj incelemeye gönderildi.'), 'success')
    } catch (error) {
      emitPageToast(error instanceof Error ? error.message : t('common.error', 'Hata oluştu.'), 'error')
    } finally {
      setReviewDepartmentId('')
      setSendingDepartmentReview(false)
    }
  }

  const handleReviewDepartmentSelect = (departmentId: string) => {
    setReviewDepartmentId('')
    const department = reviewDepartmentOptions.find(option => option.value === departmentId)
    if (!department) return
    // Aynı birime daha önce gönderilmiş ve henüz incelenmemişse tekrar onay istenmez (#6abfbae9).
    if ((activeDetail?.pendingDepartmentReviewDepartmentIds ?? []).includes(departmentId)) {
      setConfirmDialog({
        title: t('whatsapp.departmentReviewConfirmTitle', 'İncelemeye Gönder'),
        titleDivider: true,
        message: (
          <>
            {t('whatsapp.departmentReviewConfirmPrefix', 'Bu mesaj incelenmek üzere ')}
            <span className="font-semibold text-emerald-600">{department.label}</span>
            {t('whatsapp.departmentReviewAlreadySentSuffix', "'ne zaten gönderilmiştir. Mesaj henüz incelenmemiştir.")}
          </>
        ),
        hideCancel: true,
        confirmLabel: t('common.close', 'Kapat'),
        messageClassName: 'text-justify',
        variant: 'success',
        onConfirm: () => {},
      })
      return
    }
    setConfirmDialog({
      title: t('whatsapp.departmentReviewConfirmTitle', 'İncelemeye Gönder'),
      titleDivider: true,
      message: (
        <>
          {t('whatsapp.departmentReviewConfirmPrefix', 'Bu mesaj incelenmek üzere ')}
          <span className="font-semibold text-emerald-600">{department.label}</span>
          {t('whatsapp.departmentReviewConfirmSuffix', "'ne gönderilecektir. Onaylıyor musunuz?")}
        </>
      ),
      confirmLabel: t('common.confirm', 'Onayla'),
      messageClassName: 'text-justify',
      variant: 'success',
      onConfirm: () => void handleSendDepartmentReview(departmentId),
    })
  }

  const handleShowTerminalNote = (entry: CitizenConversationTimelineEntry) => {
    const isCancelled = entry.relatedJobTerminalStatus === 'Cancelled'
    setConfirmDialog({
      title: t('whatsapp.terminalNote.label', 'Not'),
      titleDivider: true,
      titleTone: isCancelled ? 'danger' : 'success',
      message: entry.relatedJobTerminalNote ?? '',
      hideCancel: true,
      confirmLabel: t('common.close', 'Kapat'),
      variant: isCancelled ? 'destructive' : 'success',
      onConfirm: () => {},
    })
  }

  const activeDetail = detail?.citizenConversationId === conversationId ? detail : null
  const reviewDepartmentOptions = useMemo(() => {
    if (!activeDetail) return []
    const pendingReviewDeptIds = new Set(activeDetail.pendingDepartmentReviewDepartmentIds ?? [])
    const seen = new Map<string, string>()
    activeDetail.tickets.forEach(ticket => {
      if (ticket.departmentId && ticket.departmentName && !seen.has(ticket.departmentId)) {
        seen.set(ticket.departmentId, ticket.departmentName)
      }
    })
    return Array.from(seen.entries()).map(([value, label]) => ({
      value,
      label,
      trailing: pendingReviewDeptIds.has(value)
        ? (
          <span className="whatsapp-fab-badge whatsapp-review-dept-row-badge shrink-0" aria-hidden="true">
            1
          </span>
        )
        : undefined,
    }))
  }, [activeDetail])
  const openTicket = activeDetail ? pickReplyTicket(activeDetail.tickets) : undefined
  const primaryTicket = openTicket ?? activeDetail?.tickets[activeDetail.tickets.length - 1]
  const replySocialMessageId = activeDetail ? pickReplySocialMessageId(activeDetail) : undefined
  const createRequestSocialMessageId = activeDetail ? pickCreateRequestSocialMessageId(activeDetail) : undefined
  const hasExistingCitizenRequest = activeDetail ? conversationHasCitizenRequest(activeDetail) : false

  const windowOpen = isWhatsApp24hWindowOpen(activeDetail?.lastInboundAt ?? null)
  const hasSelectableTemplates = userQuickReplies.length > 0

  const storedPhone = citizenPhoneOrEmpty(activeDetail?.citizenPhone ?? citizenPhone)
  const storedName = (activeDetail?.citizenName ?? citizenName)?.trim() ?? ''
  const usernameOnly = !storedPhone
  const phoneForHeader = usernameOnly ? null : storedPhone
  const headerTitleIsPhoneOnly = !usernameOnly && !storedName && Boolean(storedPhone)
  const usernameLabel = activeDetail?.whatsAppUsername?.trim() || citizenUsername?.trim() || ''
  const headerTitle = usernameOnly
    ? (usernameLabel || t('whatsapp.usernameOnly', 'WhatsApp kullanıcısı'))
    : (storedName || (storedPhone ? formatPhone(storedPhone) : t('social.conversation', 'Konuşma')))
  const headerInitials = usernameOnly
    ? getInitials(usernameLabel)
    : (storedName ? getInitials(storedName) : null)
  const inboundSenderLabel = usernameOnly
    ? (usernameLabel || null)
    : storedName
      ? `${storedName}${storedPhone ? ` ${formatPhone(storedPhone)}` : ''}`
      : storedPhone
        ? formatPhone(storedPhone)
        : null
  const showUrgentBadge = isUrgentConversationPriority(primaryTicket?.priority)
  const canManageOperatorLock = user?.role === 'Operator' || user?.role === 'SystemAdmin'
  const detailMatchesConversation = activeDetail?.citizenConversationId === conversationId
  const operatorLockedByUserId = detailMatchesConversation
    ? (activeDetail?.operatorLockedByUserId ?? null)
    : (lockedByUserId ?? null)
  const operatorLockedByOther = Boolean(
    operatorLockedByUserId && user?.userId && operatorLockedByUserId !== user.userId,
  )
  const operatorLocked = Boolean(operatorLockedByUserId)
  const operatorLockedByDisplayName = detailMatchesConversation
    ? (activeDetail?.operatorLockedByDisplayName ?? null)
    : (lockedByDisplayName ?? null)
  const canReleaseOperatorLock = Boolean(
    operatorLocked
    && user
    && (user.role === 'SystemAdmin' || (user.userId && user.userId === operatorLockedByUserId)),
  )
  const toggleOperatorLock = (nextLocked: boolean) => {
    const previousId = activeDetail?.operatorLockedByUserId ?? null
    const previousName = activeDetail?.operatorLockedByDisplayName ?? null
    setDetail(current => {
      if (!current || current.citizenConversationId !== conversationId) return current
      return {
        ...current,
        operatorLockedByUserId: nextLocked ? user?.userId ?? null : null,
        operatorLockedByDisplayName: nextLocked ? user?.displayName ?? null : null,
      }
    })
    void Promise.resolve(onToggleOperatorLock?.(nextLocked)).catch(() => {
      setDetail(current => {
        if (!current || current.citizenConversationId !== conversationId) return current
        return {
          ...current,
          operatorLockedByUserId: previousId,
          operatorLockedByDisplayName: previousName,
        }
      })
    })
  }
  const pendingBadgeSearchLabel = useMemo(
    () => t('whatsapp.pendingBadge', 'Beklemede'),
    [t],
  )
  const normalizedChatSearch = chatSearch.trim().toLocaleLowerCase('tr')
  const activeChatSearch = normalizedChatSearch.length >= 3 ? normalizedChatSearch : ''
  const pendingFileMatchesSearch = Boolean(
    pendingFile && activeChatSearch && pendingBadgeSearchLabel.toLocaleLowerCase('tr').includes(activeChatSearch),
  )
  const visibleTimeline = useMemo(() => {
    if (!activeDetail) return []
    const timeline = filterVisibleConversationEntries(activeDetail.timeline)
    const filtered = activeChatSearch
      ? timeline.filter(entry => conversationEntryMatchesChatSearch(entry, activeChatSearch, pendingBadgeSearchLabel))
      : timeline
    return [...filtered].sort(compareConversationEntriesByDisplayTime)
  }, [activeDetail, activeChatSearch, pendingBadgeSearchLabel])

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-white text-[color:var(--color-foreground)]">
      <header className={`whatsapp-conversation-detail-header relative z-20 flex shrink-0 gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 ${headerTitleIsPhoneOnly ? 'items-center' : 'items-start'}`}>
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-200 text-sm font-bold text-emerald-800">
          {headerInitials ?? <img src="/icons/whatsapp.webp" alt="" className="size-6" aria-hidden="true" />}
        </div>
        <div className={`min-w-0 flex-1 ${headerTitleIsPhoneOnly ? 'pt-0.5' : ''}`}>
          {!headerTitleIsPhoneOnly ? (
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
              <p className="truncate leading-tight text-[15px] font-semibold text-slate-900">{headerTitle}</p>
              {canManageOperatorLock && onToggleOperatorLock ? (
                <OperatorLockControl
                  locked={operatorLocked}
                  canReleaseLock={canReleaseOperatorLock}
                  lockerDisplayName={operatorLockedByDisplayName}
                  onToggle={() => toggleOperatorLock(!operatorLocked)}
                  t={t}
                />
              ) : null}
              {showUrgentBadge ? (
                <span className="shrink-0 rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-amber-950">
                  ACİL
                </span>
              ) : null}
            </div>
          ) : null}
          {phoneForHeader ? (
            <div className={`flex min-w-0 items-center gap-2 ${headerTitleIsPhoneOnly ? '' : 'mt-1'}`}>
              <p className={`min-w-0 truncate leading-tight ${headerTitleIsPhoneOnly ? 'text-[13px] font-bold text-slate-600' : 'text-[11px] text-slate-500'}`}>
                {formatPhone(phoneForHeader)}
              </p>
              {headerTitleIsPhoneOnly && canManageOperatorLock && onToggleOperatorLock ? (
                <OperatorLockControl
                  locked={operatorLocked}
                  canReleaseLock={canReleaseOperatorLock}
                  lockerDisplayName={operatorLockedByDisplayName}
                  onToggle={() => toggleOperatorLock(!operatorLocked)}
                  t={t}
                />
              ) : null}
              <ConversationHeaderReplyStatus
                summary={statusSummary}
                lastInboundAt={activeDetail?.lastInboundAt ?? null}
                onMarkWaitingReplied={onMarkWaitingReplied}
                onMarkPendingApprovalCleared={onMarkPendingApprovalCleared}
                phoneOnly={headerTitleIsPhoneOnly}
              />
            </div>
          ) : headerTitleIsPhoneOnly ? null : (
            <div className="mt-1 flex min-w-0 items-center gap-2">
              <ConversationHeaderReplyStatus
                summary={statusSummary}
                lastInboundAt={activeDetail?.lastInboundAt ?? null}
                onMarkWaitingReplied={onMarkWaitingReplied}
                onMarkPendingApprovalCleared={onMarkPendingApprovalCleared}
                phoneOnly={headerTitleIsPhoneOnly}
              />
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {phoneForHeader ? (
            <button
              type="button"
              onClick={() => onOpenViewRequests(phoneForHeader)}
              className="hidden shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 lg:inline-flex"
            >
              <ClipboardList {...DETAIL_ICON_PROPS} className="size-3.5 text-emerald-600" />
              {t('whatsapp.viewRequestsByNumber', 'Numaranın Talepleri')}
            </button>
          ) : null}
          <button
            type="button"
            aria-label={t('common.search', 'Ara')}
            onClick={() => setShowChatSearch(current => !current)}
            className="flex size-8 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
          >
            <Search className="size-4" />
          </button>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-label={t('common.more', 'Diğer')}
              onClick={() => setMenuOpen(current => !current)}
              className="flex size-8 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
            >
              <MoreVertical className="size-4" />
            </button>
            {menuOpen ? (
              <div className="dropdown-menu-panel absolute right-0 top-full z-20 mt-1 min-w-[13rem] py-1">
                {activeDetail ? (
                  <>
                    <button
                      type="button"
                      className="dropdown-menu-item !justify-start gap-2.5"
                      disabled={operatorLockedByOther}
                      onClick={() => {
                        setMenuOpen(false)
                        onOpenCreateRequest(createRequestSocialMessageId, { hasExistingRequest: hasExistingCitizenRequest })
                      }}
                    >
                      <ClipboardPlus {...DETAIL_ICON_PROPS} className="size-4 text-emerald-600" />
                      {t('nav.createRequest', 'Talep oluştur')}
                    </button>
                    <div className="mx-3 border-t border-slate-200" role="separator" />
                  </>
                ) : null}
                <button
                  type="button"
                  className="dropdown-menu-item !justify-start gap-2.5"
                  onClick={() => {
                    setMenuOpen(false)
                    if (detail) onOpenViewRequests(detail.citizenPhone)
                  }}
                >
                  <ClipboardList {...DETAIL_ICON_PROPS} />
                  {t('whatsapp.viewRequestsByNumber', 'Numaranın Talepleri')}
                </button>
                {onToggleBlocked && (user?.role === 'Operator' || user?.role === 'SystemAdmin') ? (
                  <button
                    type="button"
                    className="dropdown-menu-item !justify-start gap-2.5"
                    onClick={() => {
                      setMenuOpen(false)
                      const blocked = Boolean(activeDetail?.isBlocked)
                      blockReasonRef.current = ''
                      setConfirmDialog({
                        title: blocked
                          ? t('whatsapp.unblockNumber', 'Numara Engelini Kaldır')
                          : t('whatsapp.blockNumber', 'Numarayı Engelle'),
                        titleDivider: true,
                        wide: !blocked,
                        message: blocked
                          ? t('whatsapp.unblockNumberConfirmDetail', 'Engel kaldırılınca vatandaş WhatsApp üzerinden yeniden mesaj gönderebilir. Bu numaranın engelini kaldırmak istediğinize emin misiniz?')
                          : t('whatsapp.blockNumberConfirm', 'Bu numara engellenince vatandaş WhatsApp ile mesaj gönderemez. Devam edilsin mi?'),
                        details: blocked ? undefined : (
                          <label className="block text-sm">
                            <span className="mb-1 flex items-center gap-1 font-semibold text-slate-800">
                              {t('whatsapp.blockReason', 'Engelleme Sebebi')}
                              <span className="text-[10px] font-normal text-slate-400">{t('whatsapp.blockReasonMaxHint', '(Max 100 karakter)')}</span>
                              <span className="text-red-600" aria-hidden="true">*</span>
                            </span>
                            <textarea
                              rows={3}
                              maxLength={100}
                              required
                              className="field-input w-full resize-y"
                              onChange={event => { blockReasonRef.current = event.target.value }}
                            />
                          </label>
                        ),
                        confirmLabel: blocked ? t('common.confirm', 'Onayla') : t('whatsapp.blockNumber', 'Numarayı Engelle'),
                        cancelLabel: blocked ? t('common.dismiss', 'Vazgeç') : undefined,
                        variant: blocked ? 'success' : 'destructive',
                        closeOnConfirm: false,
                        onConfirm: () => {
                          if (!blocked) {
                            const reason = blockReasonRef.current.trim()
                            if (!reason) {
                              emitPageToast(t('whatsapp.blockReasonRequired', 'Engelleme sebebi zorunludur.'), 'error')
                              return
                            }
                          }
                          setConfirmDialog(null)
                          void onToggleBlocked(!blocked, blocked ? null : blockReasonRef.current)
                        },
                      })
                    }}
                  >
                    <Ban {...DETAIL_ICON_PROPS} className="size-4 text-red-600" />
                    {activeDetail?.isBlocked
                      ? t('whatsapp.unblockNumber', 'Numara Engelini Kaldır')
                      : t('whatsapp.blockNumber', 'Numarayı Engelle')}
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {showChatSearch ? (
            <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-2">
              <DeferredComposerInput
                type="search"
                value={chatSearch}
                onChange={value => {
                  markComposerBusy()
                  setChatSearch(value)
                }}
                placeholder={t('whatsapp.searchInConversation', 'Mesajlarda ara…')}
                className="conversation-chat-search field-input w-full py-2 text-sm"
              />
            </div>
          ) : null}

          <div
            ref={scrollContainerRef}
            onScroll={updatePinnedToBottom}
            className="whatsapp-chat-bg whatsapp-message-pane min-h-0 flex-1 space-y-2.5 overflow-x-hidden overflow-y-auto px-4 py-4"
          >
            {loading && !activeDetail ? (
              null
            ) : !activeDetail || (visibleTimeline.length === 0 && !pendingFileMatchesSearch) ? (
              <p className="mt-8 text-center text-sm text-slate-500">
                {activeChatSearch ? t('whatsapp.searchNoResults', 'Eşleşen mesaj yok.') : t('social.noMessages', 'Henüz mesaj yok')}
              </p>
            ) : (
              visibleTimeline.map((entry, index) => {
                const previousEntry = index > 0 ? visibleTimeline[index - 1] : null
                const entryDisplayAt = resolveConversationEntryBubbleTime(entry).displayAt
                const previousDisplayAt = previousEntry
                  ? resolveConversationEntryBubbleTime(previousEntry).displayAt
                  : null
                const showDivider = index === 0 || (previousDisplayAt && !conversationSameDay(entryDisplayAt, previousDisplayAt))
                return (
                  <Fragment key={entry.entryId || index}>
                    {showDivider ? <DateDivider light label={dayLabel(entryDisplayAt)} /> : null}
                    <div
                      ref={element => {
                        if (element) entryRefs.current.set(index, element)
                        else entryRefs.current.delete(index)
                      }}
                      className={highlightEntryIndex === index ? 'rounded-2xl ring-2 ring-[color:var(--color-primary)] ring-offset-2 ring-offset-[var(--wa-chat-bg)] transition-shadow' : undefined}
                    >
                      <ConversationEntryBubble
                        entry={entry}
                        theme="light"
                        highlightOutboundPhrases
                        inboundSenderLabel={inboundSenderLabel}
                        canSendPending={canSendPending}
                        suppressPendingUi={suppressedPendingEntryIds.has(entry.entryId)}
                        onSendPending={() => handleSendPending(entry)}
                        sendingPending={sendingPendingId === entry.entryId}
                        onEditPending={(_entryId, content) => handleEditPending(entry, content)}
                        onReEngagementBlocked={showReEngagementWarningDialog}
                        conversationOutside24hWindow={!windowOpen}
                        onShowTerminalNote={() => handleShowTerminalNote(entry)}
                      />
                    </div>
                  </Fragment>
                )
              })
            )}
            {pendingFile && (!activeChatSearch || pendingFileMatchesSearch) ? (
              <div className="flex flex-col items-end">
                <div
                  className={`conversation-entry-bubble ${pendingFile.type.startsWith('image/') ? 'px-1.5 py-1.5' : 'px-3 py-2'} rounded-xl rounded-tr-sm text-[13px] text-white shadow-md ring-1 ring-white/10`}
                  style={{ background: 'var(--color-header-from)' }}
                >
                  {pendingSenderLabel ? (
                    <ConversationSenderHeader label={pendingSenderLabel} variant="inline" tone="outbound" />
                  ) : null}
                  <WhatsAppOutboundAttachmentChip
                    fileName={pendingFile.name}
                    isImage={pendingFile.type.startsWith('image/')}
                    previewUrl={pendingFilePreviewUrl}
                    compact
                    onDismiss={() => {
                      setPendingFile(null)
                      setPendingFileEditing(false)
                    }}
                    dismissDisabled={sending}
                    dismissLabel={t('common.dismiss', 'Vazgeç')}
                    caption={pendingFileEditing ? undefined : replyText}
                  />
                  {pendingFileEditing ? (
                    <DeferredComposerTextarea
                      rows={2}
                      value={replyText}
                      onChange={value => {
                        rememberReplyText(value)
                        setReplyText(value)
                      }}
                      onFocus={() => handleComposerEngaged()}
                      placeholder={t('whatsapp.attachmentCaptionPlaceholder', 'Ek açıklaması yaz...')}
                      className="mt-2 w-full min-w-[14rem] resize-none rounded-lg bg-white/95 px-2 py-1.5 text-sm leading-snug text-slate-900 outline-none ring-1 ring-white/40"
                    />
                  ) : null}
                  <p className="mt-1.5 flex items-baseline justify-end gap-1 text-[10px] text-white/65">
                    <span className="font-semibold tracking-wide">{t('whatsapp.pendingBadge', 'Beklemede')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pendingFileClock}</span>
                  </p>
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPendingFileEditing(current => !current)}
                    disabled={sending}
                    className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <PenLine className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t('common.edit', 'Düzenle')}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSend()}
                    disabled={sending || operatorLocked}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {sending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                    {t('whatsapp.sendPendingMessage', 'Mesajı Gönder')}
                  </button>
                </div>
              </div>
            ) : null}
            <div ref={bottomRef} />
          </div>

          {(loading || replySocialMessageId) ? (
            <footer className="whatsapp-conversation-footer relative z-20 shrink-0 space-y-3 border-t border-slate-200 bg-white px-4 py-3">
              <div className="space-y-2">
                <div className="whatsapp-composer-top-row grid grid-cols-[1fr_auto] items-center gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2 whatsapp-composer-toolbar">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ATTACHMENT_FILE_ACCEPT}
                  className="hidden"
                  onChange={event => {
                    const file = event.target.files?.[0] ?? null
                    setPendingFile(file)
                    setPendingFileEditing(false)
                    if (file) {
                      if (!isAllowedAttachmentFileName(file.name)) {
                        window.alert(t('attachments.errorType', 'Yalnızca resim (JPG, PNG), PDF ve Office dosyaları yüklenebilir.'))
                        setPendingFile(null)
                        return
                      }
                      if (file.size > ATTACHMENT_MAX_TOTAL_BYTES) {
                        window.alert(t('attachments.errorSize', 'Dosya boyutu 5 MB\'ı aşamaz.'))
                        setPendingFile(null)
                        return
                      }
                      setIsPinnedToBottom(true)
                      window.setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
                    }
                    window.setTimeout(() => {
                      if (event.target) event.target.value = ''
                    }, 0)
                  }}
                />
                <div className="whatsapp-template-row inline-flex items-center gap-1.5">
                <WhatsAppTemplatePicker
                  userQuickReplies={userQuickReplies}
                  menuAlign="start"
                  onSelect={template => {
                    rememberReplyText(template.content)
                    setReplyText(template.content)
                    if (template.source === 'meta') {
                      setSelectedMetaTemplate({
                        name: template.name,
                        language: template.metaLanguageCode ?? 'tr',
                        templateId: template.templateId.startsWith('meta-')
                          ? template.templateId.slice('meta-'.length)
                          : template.templateId,
                      })
                    } else {
                      setSelectedMetaTemplate(null)
                    }
                  }}
                />
                <UserQuickReplyAddButton onChanged={onUserQuickRepliesChanged} />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={sending}
                  className="inline-flex h-[2.125rem] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Paperclip className="size-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                  {t('attachments.addFile', 'Dosya ekle')}
                </button>
                {reviewDepartmentOptions.length > 0 ? (
                  <div className="whatsapp-review-dept-select relative min-w-0 max-w-full shrink">
                    <SingleSelectDropdown
                      options={reviewDepartmentOptions}
                      value={reviewDepartmentId}
                      onChange={value => {
                        if (value) handleReviewDepartmentSelect(value)
                      }}
                      placeholder={t('whatsapp.sendForDepartmentReview', 'Mesajı İncelemeye Gönder')}
                      disabled={sending || sendingDepartmentReview}
                      className="min-w-0 max-w-full"
                      triggerClassName="whatsapp-review-dept-trigger inline-flex h-[2.125rem] w-full min-w-0 max-w-full items-center rounded-full border border-slate-200 bg-white px-3 text-[11px] font-semibold text-slate-700"
                      menuScrollClassName="whatsapp-department-review-menu-scroll"
                      matchTriggerWidth
                      menuWidthExtraPx={reviewMenuMatchTrigger ? 0 : 48}
                      menuExpand="right"
                      triggerLeading={<Eye className="size-3.5 shrink-0 text-emerald-600" aria-hidden="true" />}
                    />
                    {(detail?.pendingDepartmentReviewCount ?? 0) > 0 ? (
                      <span
                        className={`whatsapp-fab-badge whatsapp-review-send-badge pointer-events-none absolute ${formatBadgeCount(detail?.pendingDepartmentReviewCount ?? 0).length > 1 ? 'whatsapp-fab-badge--wide' : ''}`}
                        aria-hidden="true"
                      >
                        {formatBadgeCount(detail?.pendingDepartmentReviewCount ?? 0)}
                      </span>
                    ) : null}
                  </div>
                ) : null}
                </div>
                  </div>
                  <div className="size-11 invisible shrink-0 pointer-events-none" aria-hidden="true" />
                </div>
              </div>
              <div className="grid grid-cols-[1fr_auto] items-end gap-2">
                <DeferredComposerTextarea
                  key={composerResetKey}
                  rows={3}
                  value={replyText}
                  onChange={value => {
                    rememberReplyText(value)
                    setSelectedMetaTemplate(current => (current ? null : current))
                  }}
                  onFocus={() => handleComposerEngaged()}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      void handleSend()
                    }
                  }}
                  placeholder={t('whatsapp.replyPlaceholder', 'Mesaj yazın...')}
                  disabled={!windowOpen && !hasSelectableTemplates}
                  className="field-input min-h-[4.25rem] max-h-28 resize-none bg-slate-50 py-3 text-sm disabled:opacity-50"
                />
                <OperatorLockBlockedOverlay
                  active={operatorLockedByOther}
                  lockerDisplayName={operatorLockedByDisplayName}
                  tooltip="up"
                  t={t}
                >
                  <OperatorLockHoverTip
                    text={operatorLocked ? undefined : t('whatsapp.sendMessage', 'Mesaj Gönder')}
                    placement="up"
                    blocked={false}
                    delayMs={250}
                  >
                    <span className={operatorLocked && !operatorLockedByOther ? 'inline-flex cursor-not-allowed' : 'inline-flex'}>
                    <button
                      type="button"
                      aria-label={t('whatsapp.sendMessage', 'Mesaj Gönder')}
                      onClick={() => void handleSend()}
                      disabled={(!replyHasText && !pendingFile) || sending || operatorLocked}
                      className={`flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-white shadow-md transition-transform hover:scale-105 disabled:opacity-50 ${operatorLocked ? 'disabled:cursor-not-allowed' : 'disabled:cursor-pointer'}${(!replyHasText && !pendingFile) || sending || operatorLocked ? ' pointer-events-none' : ''}`}
                      style={{ backgroundColor: 'var(--color-header-from)' }}
                    >
                      {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                    </button>
                    </span>
                  </OperatorLockHoverTip>
                </OperatorLockBlockedOverlay>
              </div>
            </footer>
          ) : (
            <footer className="whatsapp-conversation-footer flex shrink-0 items-center justify-center border-t border-slate-200 bg-white px-4 py-4 text-center text-xs text-slate-500">
              {t('whatsapp.noTickets')}
            </footer>
          )}
        </div>
        <ConversationProfilePanel
          detail={activeDetail}
          conversationId={conversationId}
          knownPhone={citizenPhone}
          knownUsername={citizenUsername}
          draft={profileDraft}
          saving={profileSaving}
          onDraftChange={patch => {
            handleComposerEngaged()
            profileDirtyRef.current = true
            setProfileDraft(current => {
              const next = { ...current, ...patch }
              profileDraftRef.current = next
              return next
            })
          }}
          onSave={() => { void handleProfileSave() }}
          canCreateRequest={Boolean(activeDetail) && !operatorLockedByOther}
          onCreateRequest={activeDetail
            ? () => {
                void (async () => {
                  if (!citizenPhoneOrEmpty(activeDetail.citizenPhone)) {
                    const saved = await handleProfileSave()
                    if (!saved) return
                  }
                  const draft = profileDraftRef.current
                  onOpenCreateRequest(createRequestSocialMessageId, {
                    hasExistingRequest: hasExistingCitizenRequest,
                    citizenName: normalizeTitleCaseField(draft.citizenName) || activeDetail.citizenName || null,
                    citizenPhone: citizenPhoneOrEmpty(draft.citizenPhone) || citizenPhoneOrEmpty(activeDetail.citizenPhone) || null,
                  })
                })()
              }
            : undefined}
        />
      </div>
      <ConfirmDialog state={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </div>
  )
}

// ─── main page ───────────────────────────────────────────────────────────────

export function WhatsAppConversationsPage() {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const locale = getLocale(i18n.language)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchParams] = useSearchParams()
  const requestedPhone = searchParams.get('phone') ?? ''
  const requestedAt = searchParams.get('at') ?? ''
  const requestedMessageId = searchParams.get('messageId') ?? ''
  const [conversations, setConversations] = useState<CitizenConversationSummary[]>([])
  const { trustedNetwork, serverPaged, serverTotalCount, serverChipCounts, loadGrid } = useServerPagedGrid()
  const [conversationPage, setConversationPage] = useState(1)
  const [conversationPageSize, setConversationPageSize] = useState(10)
  const [blockedServerTotal, setBlockedServerTotal] = useState<number | null>(null)
  const [blockedServerRows, setBlockedServerRows] = useState<CitizenConversationSummary[]>([])
  const [userQuickReplies, setUserQuickReplies] = useState<UserQuickReplyTemplate[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [requestModalMessage, setRequestModalMessage] = useState<SocialMessage | null>(null)
  const [requestModalEditJobId, setRequestModalEditJobId] = useState<string | null>(null)
  const [requestModalForceNew, setRequestModalForceNew] = useState(false)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterFrom, setFilterFrom] = useState('')
  const [filterTo, setFilterTo] = useState('')
  const [listFilter, setListFilter] = useState<ConversationListFilter>('all')
  const [statusFilter] = useState<ConversationStatusFilter>('all')
  const [blockedListOpen, setBlockedListOpen] = useState(false)
  const [blockedListSearch, setBlockedListSearch] = useState('')
  const [blockedListSearchCompact, setBlockedListSearchCompact] = useState(false)
  const [blockedListPage, setBlockedListPage] = useState(1)
  const [blockedListPageSize, setBlockedListPageSize] = useState(BLOCKED_LIST_DEFAULT_PAGE_SIZE)
  const [unblockConfirm, setUnblockConfirm] = useState<ConfirmDialogState | null>(null)
  const {
    filters: blockedListFilters,
    setFilter: setBlockedListFilter,
    clearFilters: clearBlockedListFilters,
    matchesFilters: matchesBlockedListFilters,
  } = useColumnFilters()
  const {
    sortKey: blockedListSortKey,
    sortDir: blockedListSortDir,
    toggleSort: toggleBlockedListSort,
    sortItems: sortBlockedListItems,
  } = useSortable()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const pinnedConversationRef = useRef<CitizenConversationSummary | null>(null)
  const withPinnedConversation = (rows: CitizenConversationSummary[]) => {
    const pinned = pinnedConversationRef.current
    if (!pinned) return rows
    return rows.some(item => item.citizenConversationId === pinned.citizenConversationId)
      ? rows
      : [pinned, ...rows]
  }
  const [detailRefreshKey, setDetailRefreshKey] = useState(0)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)')
    const sync = () => setBlockedListSearchCompact(mediaQuery.matches)
    sync()
    mediaQuery.addEventListener('change', sync)
    return () => mediaQuery.removeEventListener('change', sync)
  }, [])

  // Yanıt bekliyor 0 olunca sol menü rozeti hemen kaybolsun (card #6a6b6ec6).
  useEffect(() => {
    if (serverPaged) {
      if (serverChipCounts?.unread != null) {
        queryClient.setQueryData(queryKeys.conversations.waitingReplyCount(), serverChipCounts.unread)
      }
      if (serverChipCounts?.unreadMessages != null) {
        queryClient.setQueryData(queryKeys.conversations.unreadMessageCount(), serverChipCounts.unreadMessages)
      }
      return
    }
    syncWaitingWhatsAppReplyCount(queryClient, conversations)
    syncWhatsAppUnreadMessageCount(queryClient, conversations)
  }, [conversations, queryClient, serverPaged, serverChipCounts])

  const loadAuxiliaryData = useCallback(async (isActive: () => boolean) => {
    try {
      const [quickReplyResult, metaTemplateResult, departmentResult] = await Promise.allSettled([
        api.getUserQuickReplies(),
        api.getWhatsAppTemplates(),
        api.getDepartments(),
      ])
      if (!isActive()) return
      if (quickReplyResult.status === 'fulfilled') {
        const metaTemplates = metaTemplateResult.status === 'fulfilled'
          ? metaTemplateResult.value
              .filter(template => template.isActive && template.channel === WHATSAPP_META_TEMPLATE_CHANNEL)
              .map(template => ({
                templateId: `meta-${template.templateId}`,
                name: template.name,
                content: template.content,
                source: 'meta' as const,
                metaLanguageCode: template.metaLanguageCode ?? 'tr',
              }))
          : []
        setUserQuickReplies([
          ...metaTemplates,
          ...quickReplyResult.value.map(template => ({ ...template, source: 'user' as const })),
        ])
      }
      if (departmentResult.status === 'fulfilled') {
        setDepartments(departmentResult.value)
      }
    } catch {
      // Ignore background auxiliary load failures.
    }
  }, [])

  const loadConversations = useCallback(async (isActive: () => boolean) => {
    if (trustedNetwork === null) return
    setLoading(true)
    try {
      const data = serverPaged
        ? await loadGrid(
          () => api.getCitizenConversations({ whatsAppOnly: true }),
          grid => api.getCitizenConversationsGrid({ whatsAppOnly: true, grid }),
          {
            page: conversationPage,
            pageSize: conversationPageSize,
            search: search.trim().length >= 3 ? search : undefined,
            from: filterFrom,
            to: filterTo,
            view: listFilter,
            kind: statusFilter === 'all' ? undefined : statusFilter,
            sortKey: 'lastMessageAt',
            sortDir: 'desc',
          },
        )
        : await api.getCitizenConversations({ whatsAppOnly: true })
      if (!isActive()) return
      setConversations(withPinnedConversation(data))
    } finally {
      if (isActive()) setLoading(false)
    }
    scheduleIdleTask(() => {
      if (isActive()) void loadAuxiliaryData(isActive)
    })
  }, [loadAuxiliaryData, trustedNetwork, loadGrid, conversationPage, conversationPageSize, search, filterFrom, filterTo, listFilter, statusFilter])

  const silentRefreshConversations = useCallback(async () => {
    try {
      if (serverPaged) {
        const data = await loadGrid(
          () => api.getCitizenConversations({ whatsAppOnly: true }),
          grid => api.getCitizenConversationsGrid({ whatsAppOnly: true, grid }),
          {
            page: conversationPage,
            pageSize: conversationPageSize,
            search: search.trim().length >= 3 ? search : undefined,
            from: filterFrom,
            to: filterTo,
            view: listFilter,
            kind: statusFilter === 'all' ? undefined : statusFilter,
            sortKey: 'lastMessageAt',
            sortDir: 'desc',
          },
        )
        if (mountedRef.current) setConversations(withPinnedConversation(data))
        return
      }
      const data = await api.getCitizenConversations({ whatsAppOnly: true })
      if (mountedRef.current) setConversations(withPinnedConversation(data))
    } catch {
      // Ignore background refresh failures.
    }
  }, [trustedNetwork, loadGrid, conversationPage, conversationPageSize, search, filterFrom, filterTo, listFilter, statusFilter])

  // SignalR bağlantısı kopup yeniden kurulursa (VPN/ağ kesintisi), kopukluk sırasında
  // kaçırılan mesajlar sayfa yenilenmeden görünsün diye liste ve açık konuşma tazelenir (card #1493).
  useSignalR({
    onReconnected: useCallback(() => {
      void silentRefreshConversations()
      setDetailRefreshKey(key => key + 1)
    }, [silentRefreshConversations]),
  })

  // Konuşma listesi yalnızca SignalR olayına bağlıysa, kaçırılan tek bir mesaj yayınında
  // (ör. sekme arka plandayken bağlantı kısa süreliğine kopması) liste sayfa yenilenmeden
  // güncellenmiyordu. WhatsAppNotificationFab'daki yedek polling ile aynı desen.
  useEffect(() => {
    if (document.visibilityState !== 'visible') return
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void silentRefreshConversations()
      }
    }, 12_000)
    return () => window.clearInterval(timer)
  }, [silentRefreshConversations])

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void silentRefreshConversations()
      }
    }
    const onFocus = () => {
      void silentRefreshConversations()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('focus', onFocus)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('focus', onFocus)
    }
  }, [silentRefreshConversations])

  const refreshUserQuickReplies = useCallback(async () => {
    try {
      const [quickReplies, metaTemplates] = await Promise.all([
        api.getUserQuickReplies(),
        api.getWhatsAppTemplates(),
      ])
      setUserQuickReplies([
        ...metaTemplates
          .filter(template => template.isActive && template.channel === WHATSAPP_META_TEMPLATE_CHANNEL)
          .map(template => ({
            templateId: `meta-${template.templateId}`,
            name: template.name,
            content: template.content,
            source: 'meta' as const,
            metaLanguageCode: template.metaLanguageCode ?? 'tr',
          })),
        ...quickReplies.map(template => ({ ...template, source: 'user' as const })),
      ])
    } catch {
      // Ignore background refresh failures.
    }
  }, [])

  useEffect(() => {
    let active = true
    const isActive = () => active
    void loadConversations(isActive)
    return () => {
      active = false
    }
  }, [loadConversations])

  // ?phone= ile gelindiğinde arama kutusu doldurulmadan, doğrudan ilgili konuşma açılır (card #1494).
  useEffect(() => {
    if (!requestedPhone) return
    const requestedDigits = normalizePhone(requestedPhone)
    const matchingConversation = conversations.find(conversation => normalizePhone(conversation.citizenPhone) === requestedDigits)
    if (matchingConversation) {
      pinnedConversationRef.current = matchingConversation
      setSelectedId(matchingConversation.citizenConversationId)
      return
    }
    if (!serverPaged) {
      setSelectedId(null)
      return
    }
    let cancelled = false
    void api.getCitizenConversations({ whatsAppOnly: true }).then(all => {
      if (cancelled) return
      const match = all.find(conversation => normalizePhone(conversation.citizenPhone) === requestedDigits)
      if (!match) {
        setSelectedId(null)
        return
      }
      pinnedConversationRef.current = match
      setConversations(prev => (
        prev.some(item => item.citizenConversationId === match.citizenConversationId)
          ? prev
          : [match, ...prev]
      ))
      setSelectedId(match.citizenConversationId)
    }).catch(() => {
      if (!cancelled) setSelectedId(null)
    })
    return () => {
      cancelled = true
    }
  }, [conversations, requestedPhone, serverPaged])

  const normalizedSearchPhone = normalizePhone(search)
  const normalizedSearchName = search.trim().toLocaleLowerCase('tr')
  const normalizedSearchTicket = search.replace(/\D/g, '')
  // "+90" / "+49" normalize 2 hane olur; + ile başlayan ülke kodunu telefon araması say (#3610).
  const searchPlusCountry = search.trim().startsWith('+') && normalizedSearchPhone.length >= 2
  const searchActive = searchPlusCountry
    || normalizedSearchPhone.length >= 3
    || normalizedSearchName.length >= 3
    || normalizedSearchTicket.length >= 3
  const filtered = useMemo(() => {
    if (serverPaged) return conversations
    const matches = conversations.filter(conversation => {
      const ticketNumber = conversation.latestCitizenRequestNumber?.toString() ?? ''
      const matchesPhoneSearch = (searchPlusCountry || normalizedSearchPhone.length >= 3)
        && normalizePhone(conversation.citizenPhone).includes(normalizedSearchPhone)
      const matchesSearch = !searchActive
        ? true
        : matchesPhoneSearch
          || (normalizedSearchName.length >= 3 && (conversation.citizenName ?? '').toLocaleLowerCase('tr').includes(normalizedSearchName))
          || (normalizedSearchTicket.length >= 3 && ticketNumber.includes(normalizedSearchTicket))
      if (!matchesSearch) return false
      if (filterFrom || filterTo) {
        const date = conversationListTimestamp(conversation).slice(0, 10)
        if (filterFrom && date < filterFrom.slice(0, 10)) return false
        if (filterTo && date > filterTo.slice(0, 10)) return false
      }
      if (listFilter === 'unread' && !isWaitingForConversationResponse(conversation)) return false
      if (listFilter === 'pendingApproval' && !conversation.hasPendingMessageApproval) return false
      if (listFilter !== 'pendingApproval') {
        if (statusFilter === 'intake' && (conversation.intakeCount ?? 0) <= 0) return false
        if (statusFilter === 'in-progress' && (conversation.inProgressCount ?? 0) <= 0) return false
        if (statusFilter === 'completed' && (conversation.completedCount ?? 0) <= 0) return false
        if (statusFilter === 'cancelled' && (conversation.cancelledCount ?? 0) <= 0) return false
      }
      return true
    })

    return matches.sort((a, b) => {
      const aTime = new Date(conversationListTimestamp(a)).getTime()
      const bTime = new Date(conversationListTimestamp(b)).getTime()
      return bTime - aTime
    })
  }, [conversations, filterFrom, filterTo, listFilter, normalizedSearchName, normalizedSearchPhone, normalizedSearchTicket, searchActive, searchPlusCountry, statusFilter, serverPaged])

  const handleListFilterChange = useCallback((value: ConversationListFilter) => {
    setListFilter(value)
    pinnedConversationRef.current = null
    setSelectedId(null)
  }, [])

  const selectedConv = conversations.find(c => c.citizenConversationId === selectedId)
    ?? (pinnedConversationRef.current?.citizenConversationId === selectedId ? pinnedConversationRef.current : null)
  const showConversationDetail = selectedId != null
    && (serverPaged || filtered.some(conversation => conversation.citizenConversationId === selectedId))

  const handleVisibleEntryAt = useCallback((displayAt: string) => {
    if (!selectedId) return
    const nextMs = Date.parse(displayAt)
    if (!Number.isFinite(nextMs)) return
    setConversations(prev => {
      const current = prev.find(item => item.citizenConversationId === selectedId)
      if (!current) return prev
      const currentMs = current.lastVisibleMessageAt
        ? Date.parse(current.lastVisibleMessageAt)
        : Number.NEGATIVE_INFINITY
      if (nextMs <= currentMs) return prev
      return prev.map(item => item.citizenConversationId === selectedId
        ? { ...item, lastVisibleMessageAt: displayAt }
        : item)
    })
  }, [selectedId])

  const handleReadMarked = useCallback(() => {
    setConversations(prev =>
      prev.map(c => c.citizenConversationId === selectedId
        ? { ...c, unreadCount: 0, hasPendingOutboundMessage: false }
        : c),
    )
  }, [selectedId])

  const handleMarkWaitingReplied = useCallback((conversationId: string) => {
    const clearedAt = new Date().toISOString()
    setConversations(prev =>
      prev.map(c => c.citizenConversationId === conversationId
        ? { ...c, waitingReplyClearedAtUtc: clearedAt }
        : c),
    )
    void api.markConversationWaitingReplied(conversationId).catch(() => {
      void silentRefreshConversations()
    })
  }, [silentRefreshConversations])

  const handleMarkPendingApprovalCleared = useCallback((conversationId: string) => {
    const clearedAt = new Date().toISOString()
    setConversations(prev =>
      prev.map(c => c.citizenConversationId === conversationId
        ? { ...c, pendingApprovalClearedAtUtc: clearedAt, hasPendingMessageApproval: false }
        : c),
    )
    void api.markConversationPendingApprovalCleared(conversationId).catch(() => {
      void silentRefreshConversations()
    })
  }, [silentRefreshConversations])

  useEffect(() => {
    const detail = selectedId
      ? {
          citizenConversationId: selectedId,
          citizenPhone: selectedConv?.citizenPhone ?? '',
        }
      : null
    window.dispatchEvent(new CustomEvent('ccc:whatsapp-active-conversation', { detail }))
    return () => {
      window.dispatchEvent(new CustomEvent('ccc:whatsapp-active-conversation', { detail: null }))
    }
  }, [selectedId, selectedConv?.citizenPhone])

  useEffect(() => {
    function handleIncomingWhatsAppMessage(event: Event) {
      const payload = (event as CustomEvent<WhatsAppMessagePayload>).detail

      if (!selectedId) {
        void silentRefreshConversations()
        return
      }

      const matchesSelected = payload.citizenConversationId === selectedId
        || (selectedConv?.citizenPhone && matchesPhone(payload.citizenPhone, selectedConv.citizenPhone))

      if (matchesSelected) {
        // Birim içi ileti ve teslim durumu güncellemeleri diğer ilgili kullanıcıların rozetini
        // sıfırlamasın diye açık konuşmada otomatik markRead atlanır.
        if (!payload.isInternal && !payload.isStatusUpdate) {
          void api.markConversationRead(selectedId)
            .then(() => handleReadMarked())
            .catch(() => {})
        }
        if (payload.isAutomaticOutbound && payload.lastMessageAt) {
          const sentAt = payload.lastMessageAt
          setConversations(prev => prev.map(c =>
            c.citizenConversationId === selectedId
              ? { ...c, lastVisibleMessageAt: sentAt }
              : c))
        }
        setDetailRefreshKey(key => key + 1)
        void silentRefreshConversations()
        return
      }

      void silentRefreshConversations()
    }

    window.addEventListener('ccc:whatsapp-message', handleIncomingWhatsAppMessage)
    return () => window.removeEventListener('ccc:whatsapp-message', handleIncomingWhatsAppMessage)
  }, [handleReadMarked, selectedConv?.citizenPhone, selectedId, silentRefreshConversations])

  const enrichMessageWithConversation = useCallback((message: SocialMessage, conversationId: string | null): SocialMessage => {
    const conversation = conversations.find(item => item.citizenConversationId === conversationId)
    if (!conversation) return message
    return {
      ...message,
      citizenName: conversation.citizenName ?? message.citizenName ?? null,
      citizenPhone: conversation.citizenPhone ?? message.citizenPhone ?? null,
    }
  }, [conversations])

  const handleOpenCreateRequest = useCallback(async (
    socialMessageId?: string,
    options?: { hasExistingRequest?: boolean; citizenName?: string | null; citizenPhone?: string | null },
  ) => {
    const conversation = conversations.find(item => item.citizenConversationId === selectedId)
    const fallbackName = options?.citizenName ?? conversation?.citizenName ?? null
    const fallbackPhone = options?.citizenPhone ?? conversation?.citizenPhone ?? null
    const stubMessage = (): SocialMessage => ({
      socialMessageId: socialMessageId ?? '',
      channel: 'WhatsApp',
      citizenHandle: fallbackPhone ?? '',
      citizenName: fallbackName,
      citizenPhone: fallbackPhone,
      content: null,
      category: null,
      status: 'New',
      assignedDepartmentId: null,
      assignedDepartmentName: null,
      jobId: null,
      citizenRequestNumber: null,
      citizenRequestNumberYear: null,
      receivedAtUtc: new Date().toISOString(),
      updatedAtUtc: null,
      citizenConversationId: selectedId,
    })

    const openWhatsAppRequest = (message: SocialMessage, forceNew: boolean) => {
      setRequestModalEditJobId(null)
      setRequestModalForceNew(forceNew)
      const enriched = enrichMessageWithConversation(message, selectedId)
      setRequestModalMessage({
        ...enriched,
        citizenName: options?.citizenName ?? enriched.citizenName ?? null,
        citizenPhone: options?.citizenPhone ?? enriched.citizenPhone ?? null,
        channel: 'WhatsApp',
      })
    }

    // Çağrı VT'si varken yanıt hedefi olmayabilir; konuşmadan yeni WhatsApp VT açılır.
    if (!socialMessageId) {
      openWhatsAppRequest(stubMessage(), true)
      return
    }

    try {
      const message = await api.getSocialMessageById(socialMessageId)
      const isUnconvertedWhatsApp = message.channel === 'WhatsApp' && !message.jobId
      // Mevcut çağrı/WA VT varsa thread'i dönüştürme — ayrı WhatsApp SocialMessage + Job.
      const forceNew = !isUnconvertedWhatsApp || Boolean(options?.hasExistingRequest)
      openWhatsAppRequest(message, forceNew)
    } catch {
      openWhatsAppRequest(stubMessage(), true)
    }
  }, [conversations, enrichMessageWithConversation, selectedId])

  const handleRequestCreated = useCallback(() => {
    suppressNewRecordSound()
    setRequestModalMessage(null)
    setRequestModalEditJobId(null)
    setRequestModalForceNew(false)
    void loadConversations(() => true)
    setDetailRefreshKey(key => key + 1)
  }, [loadConversations])

  const handleOpenViewRequests = useCallback((citizenPhone: string) => {
    const digits = toLocalPhoneFilterDigits(citizenPhone)
    if (!digits) return
    navigate(`/social?phone=${encodeURIComponent(digits)}`)
  }, [navigate])

  const handleSetBlocked = useCallback(async (conversationId: string, nextBlocked: boolean, reason?: string | null) => {
    try {
      await api.setCitizenConversationBlocked(conversationId, nextBlocked, reason)
      setConversations(prev => prev.map(item =>
        item.citizenConversationId === conversationId
          ? {
              ...item,
              isBlocked: nextBlocked,
              ...(nextBlocked
                ? {
                    blockedByDisplayName: user?.displayName ?? null,
                    blockedAtUtc: new Date().toISOString(),
                    blockedReason: reason?.trim() || null,
                  }
                : { blockedReason: null }),
            }
          : item,
      ))
      if (conversationId === selectedId) setDetailRefreshKey(key => key + 1)
      emitPageToast(nextBlocked
        ? t('whatsapp.numberBlocked', 'Numara engellendi.')
        : t('whatsapp.numberUnblocked', 'Numara engeli kaldırıldı.'))
    } catch (error) {
      emitPageToast(error instanceof Error ? error.message : t('common.error'), 'error')
    }
  }, [selectedId, t, user?.displayName])
  const handleToggleBlocked = useCallback(async (nextBlocked: boolean, reason?: string | null) => {
    if (!selectedId) return
    await handleSetBlocked(selectedId, nextBlocked, reason)
  }, [handleSetBlocked, selectedId])

  const handleToggleOperatorLock = useCallback(async (nextLocked: boolean) => {
    if (!selectedId) return
    try {
      await api.setCitizenConversationOperatorLock(selectedId, nextLocked)
      setConversations(prev => prev.map(item =>
        item.citizenConversationId === selectedId
          ? {
              ...item,
              operatorLockedByUserId: nextLocked ? user?.userId ?? null : null,
              operatorLockedByDisplayName: nextLocked ? user?.displayName ?? null : null,
            }
          : item,
      ))
      setDetailRefreshKey(key => key + 1)
      emitPageToast(
        nextLocked
          ? t('whatsapp.operatorLockedNotice', 'Mesaj kilitlenmiştir.')
          : t('whatsapp.operatorUnlockedNotice', 'Mesaj kilidi açılmıştır.'),
        nextLocked ? 'error' : 'success',
      )
    } catch (error) {
      emitPageToast(error instanceof Error ? error.message : t('common.error'), 'error')
      throw error
    }
  }, [selectedId, t, user?.displayName, user?.userId])

  const handleOpenStatusRequests = useCallback((status: ConversationStatusFilter) => {
    const params = new URLSearchParams()
    params.set('channel', 'WhatsApp')
    if (status !== 'all') {
      params.set('requestStatus', status === 'intake' ? 'processing-received' : status)
    }
    navigate(`/social?${params.toString()}`)
  }, [navigate])

  const handleSelectConversation = useCallback((conversationId: string) => {
    setSelectedId(conversationId)
    if (requestedPhone || requestedAt || requestedMessageId) {
      navigate('/whatsapp', { replace: true })
    }
  }, [navigate, requestedAt, requestedMessageId, requestedPhone])

  useEffect(() => {
    if (!blockedListOpen || !serverPaged) return
    let cancelled = false
    void api.getCitizenConversationsGrid({
      whatsAppOnly: true,
      grid: {
        page: blockedListPage,
        pageSize: blockedListPageSize,
        search: blockedListSearch,
        filters: blockedListFilters,
        sortKey: blockedListSortKey,
        sortDir: blockedListSortDir,
        view: 'blocked',
      },
    }).then(result => {
      if (cancelled) return
      setBlockedServerRows(result.items)
      setBlockedServerTotal(result.totalCount)
    }).catch(() => undefined)
    return () => { cancelled = true }
  }, [blockedListOpen, trustedNetwork, blockedListPage, blockedListPageSize, blockedListSearch, blockedListFilters, blockedListSortKey, blockedListSortDir])

  const blockedConversations = useMemo(
    () => serverPaged ? blockedServerRows : conversations.filter(item => item.isBlocked),
    [conversations, serverPaged, blockedServerRows],
  )
  const filteredBlockedConversations = useMemo(() => {
    if (serverPaged) {
      return blockedServerRows.map(item => {
        const phone = citizenPhoneOrEmpty(item.citizenPhone)
        const citizenName = phone ? (item.citizenName?.trim() ?? '') : conversationUsername(item)
        const formattedPhone = phone ? formatPhone(phone) : ''
        const blockerWhen = item.blockedAtUtc ? formatDateTime(item.blockedAtUtc, locale) : ''
        return {
          item,
          primaryName: citizenName || formattedPhone || conversationUsername(item),
          phoneLabel: citizenName && formattedPhone ? formattedPhone : '',
          blockerName: item.blockedByDisplayName?.trim() ?? '',
          blockerWhen,
          reasonText: item.blockedReason?.trim() ?? '',
        }
      })
    }
    const rows = blockedConversations
      .filter(item => matchesBlockedListSearch(item, blockedListSearch))
      .map(item => {
        const phone = citizenPhoneOrEmpty(item.citizenPhone)
        const citizenName = phone ? (item.citizenName?.trim() ?? '') : conversationUsername(item)
        const formattedPhone = phone ? formatPhone(phone) : ''
        const blockerWhen = item.blockedAtUtc ? formatDateTime(item.blockedAtUtc, locale) : ''
        return {
          item,
          primaryName: citizenName || formattedPhone || conversationUsername(item),
          phoneLabel: citizenName && formattedPhone ? formattedPhone : '',
          blockerName: item.blockedByDisplayName?.trim() ?? '',
          blockerWhen,
          reasonText: item.blockedReason?.trim() ?? '',
        }
      })
      .filter(row => matchesBlockedListFilters(row, (key, value) => {
        if (key === 'citizen') return `${value.primaryName} ${value.phoneLabel}`
        if (key === 'blocker') return `${value.blockerName} ${value.blockerWhen}`
        if (key === 'reason') return value.reasonText
        return ''
      }))
    return blockedListSortKey ? sortBlockedListItems(rows) : rows
  }, [blockedConversations, blockedListSearch, blockedListSortKey, locale, matchesBlockedListFilters, sortBlockedListItems, serverPaged, blockedServerRows])
  const handleBlockedListFilter = useCallback((key: string, value: string) => {
    setBlockedListFilter(key, value)
    setBlockedListPage(1)
  }, [setBlockedListFilter])
  const handleBlockedListSort = useCallback((key: string) => {
    toggleBlockedListSort(key)
    setBlockedListPage(1)
  }, [toggleBlockedListSort])
  const confirmUnblock = useCallback((conversationId: string) => {
    setUnblockConfirm({
      title: t('whatsapp.unblockNumber', 'Numara Engelini Kaldır'),
      titleDivider: true,
      message: t('whatsapp.unblockNumberConfirmDetail', 'Engel kaldırılınca vatandaş WhatsApp üzerinden yeniden mesaj gönderebilir. Bu numaranın engelini kaldırmak istediğinize emin misiniz?'),
      cancelLabel: t('common.dismiss', 'Vazgeç'),
      confirmLabel: t('common.confirm', 'Onayla'),
      variant: 'success',
      onConfirm: () => handleSetBlocked(conversationId, false),
    })
  }, [handleSetBlocked, t])
  const blockedListTotalCount = serverPaged ? (blockedServerTotal ?? 0) : filteredBlockedConversations.length
  const blockedListTotalPages = Math.max(1, Math.ceil(blockedListTotalCount / blockedListPageSize))
  const blockedListCurrentPage = Math.min(blockedListPage, blockedListTotalPages)
  const pagedBlockedConversations = useMemo(
    () => serverPaged ? filteredBlockedConversations : filteredBlockedConversations.slice(
      (blockedListCurrentPage - 1) * blockedListPageSize,
      blockedListCurrentPage * blockedListPageSize,
    ),
    [filteredBlockedConversations, blockedListCurrentPage, blockedListPageSize, serverPaged],
  )
  const canUnblock = user?.role === 'Operator' || user?.role === 'SystemAdmin'
  const closeBlockedList = useCallback(() => {
    setBlockedListOpen(false)
    setBlockedListSearch('')
    setBlockedListPage(1)
    clearBlockedListFilters()
  }, [clearBlockedListFilters])

  return (
    <div className="page-stack desktop-page-shell whatsapp-page-shell">
      <header className="sticky-page-header whatsapp-page-banner">
        <div className="whatsapp-page-banner-grid">
          <h1 className="page-title whatsapp-page-banner-title">{t('whatsapp.title')}</h1>
          <p className="page-subtitle whatsapp-page-banner-subtitle">{t('whatsapp.subtitle')}</p>
          <div className="scope-chips-filters whatsapp-page-banner-filters">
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
      </header>

      {/* Split panel layout — desktop-page-fill: main scroll flicker yok (#3417). */}
      <div className="desktop-page-fill flex min-h-0 flex-col overflow-hidden rounded-xl border border-[color:var(--color-border)] bg-slate-50 md:flex-row">
        {/* Left: conversation list */}
        <ConversationListPanel
          conversations={conversations}
          filtered={filtered}
          loading={loading}
          search={search}
          onSearchChange={setSearch}
          listFilter={listFilter}
          onListFilterChange={handleListFilterChange}
          onOpenBlocked={() => setBlockedListOpen(true)}
          statusFilter={statusFilter}
          onOpenStatusRequests={handleOpenStatusRequests}
          selectedId={selectedId}
          onSelect={handleSelectConversation}
          conversationPage={conversationPage}
          conversationPageSize={conversationPageSize}
          onConversationPageChange={setConversationPage}
          onConversationPageSizeChange={size => { setConversationPageSize(size); setConversationPage(1) }}
          serverPaged={serverPaged}
          serverTotalCount={serverTotalCount}
          chipCounts={serverChipCounts}
        />

        {/* Right: conversation detail */}
        <div className="min-h-[34rem] flex-1 min-w-0 overflow-hidden bg-slate-50 md:min-h-0">
          {showConversationDetail && selectedId ? (
            <ConversationDetail
              key={selectedId}
              conversationId={selectedId}
              citizenName={selectedConv?.citizenName ?? null}
              citizenPhone={selectedConv?.citizenPhone ?? null}
              citizenUsername={selectedConv?.whatsAppUsername ?? null}
              statusSummary={selectedConv ?? null}
              userQuickReplies={userQuickReplies}
              onUserQuickRepliesChanged={() => { void refreshUserQuickReplies() }}
              anchorAtUtc={requestedAt || null}
              anchorSocialMessageId={requestedMessageId || null}
              refreshSignal={detailRefreshKey}
              onReadMarked={handleReadMarked}
              onOpenCreateRequest={(socialMessageId, options) => { void handleOpenCreateRequest(socialMessageId, options) }}
              onToggleBlocked={(nextBlocked, reason) => { void handleToggleBlocked(nextBlocked, reason) }}
              onToggleOperatorLock={handleToggleOperatorLock}
              lockedByUserId={selectedConv?.operatorLockedByUserId ?? null}
              lockedByDisplayName={selectedConv?.operatorLockedByDisplayName ?? null}
              onOpenViewRequests={handleOpenViewRequests}
              onProfileSaved={() => { void silentRefreshConversations() }}
              onOutboundSent={() => {
                setConversations(prev => prev.map(c =>
                  c.citizenConversationId === selectedId
                    ? {
                        ...c,
                        lastMessageDirection: 'Outbound',
                        lastMessageAt: new Date().toISOString(),
                        lastVisibleMessageAt: new Date().toISOString(),
                      }
                    : c,
                ))
                void silentRefreshConversations()
              }}
              onVisibleEntryAt={handleVisibleEntryAt}
              onMarkWaitingReplied={selectedId ? () => handleMarkWaitingReplied(selectedId) : undefined}
              onMarkPendingApprovalCleared={selectedId ? () => handleMarkPendingApprovalCleared(selectedId) : undefined}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-[color:var(--color-muted-foreground)] gap-3">
              <img src="/icons/whatsapp.webp" alt="" className="size-12 opacity-25" aria-hidden="true" />
              <p className="text-sm">{t('whatsapp.emptyDetail')}</p>
            </div>
          )}
        </div>
      </div>

      {blockedListOpen ? createPortal(
        <ModalBackdrop onEscapeClose={closeBlockedList}>
          <div className="whatsapp-blocked-list-modal relative w-full max-w-[64rem] rounded-[var(--radius-2xl)] bg-white px-6 py-5 shadow-2xl">
            <button
              type="button"
              onClick={closeBlockedList}
              aria-label={t('common.close', 'Kapat')}
              className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <X className="size-4" />
            </button>
            <div className="mb-3 flex items-center gap-2 border-b border-slate-200 pb-2 pr-8">
              <h2 className="shrink-0 text-lg font-bold text-slate-950">
                {t('whatsapp.blockedList', 'Engellenenler')}
              </h2>
              <div className="whatsapp-blocked-list-search-wrap relative ml-3 w-[13.75rem] shrink-0">
                <Search className="pointer-events-none absolute left-1.5 top-1/2 size-3 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="text"
                  value={blockedListSearch}
                  onChange={event => { setBlockedListSearch(event.target.value); setBlockedListPage(1) }}
                  placeholder={blockedListSearchCompact
                    ? t('whatsapp.blockedListSearchMobile', 'Telefon no, isim...')
                    : t('whatsapp.blockedListSearch', 'Telefon No, vatandaş adı...')}
                  className="whatsapp-blocked-list-search field-input w-full min-w-0 pl-6 pr-7 text-[0.8125rem] leading-none"
                />
                {blockedListSearch.trim() ? (
                  <button
                    type="button"
                    onClick={() => setBlockedListSearch('')}
                    className="absolute right-2 top-1/2 flex -translate-y-1/2 cursor-pointer items-center justify-center text-red-600 transition-colors hover:text-red-700"
                    aria-label={t('common.clear', 'Temizle')}
                  >
                    <X className="size-3" strokeWidth={2.25} />
                  </button>
                ) : null}
              </div>
            </div>
            {blockedConversations.length === 0 ? (
              <p className="text-sm text-slate-600">{t('whatsapp.blockedListEmpty', 'Engellenen numara yok.')}</p>
            ) : (
              <>
              <div className={`table-wrap whatsapp-blocked-list-table-wrap${pagedBlockedConversations.length >= 5 ? ' max-h-[20rem] overflow-y-scroll' : ''}`}>
                <table className="data-table data-table--zebra whatsapp-blocked-list-table">
                  <thead>
                    <tr>
                      <th className="w-12 text-center">{t('common.rowNo', 'Sıra')}</th>
                      <FilterableTh
                        filterKey="citizen"
                        filterValue={blockedListFilters['citizen'] ?? ''}
                        onFilter={handleBlockedListFilter}
                        sortKey="primaryName"
                        currentSortKey={blockedListSortKey}
                        sortDir={blockedListSortDir}
                        onSort={handleBlockedListSort}
                      >
                        {t('whatsapp.blockedUser', 'Engellenen kullanıcı')}
                      </FilterableTh>
                      <FilterableTh
                        filterKey="blocker"
                        filterValue={blockedListFilters['blocker'] ?? ''}
                        onFilter={handleBlockedListFilter}
                        sortKey="blockerName"
                        currentSortKey={blockedListSortKey}
                        sortDir={blockedListSortDir}
                        onSort={handleBlockedListSort}
                      >
                        {t('whatsapp.blockedByStaff', 'Engelleyen Personel')}
                      </FilterableTh>
                      <FilterableTh
                        filterKey="reason"
                        filterValue={blockedListFilters['reason'] ?? ''}
                        onFilter={handleBlockedListFilter}
                        sortKey="reasonText"
                        currentSortKey={blockedListSortKey}
                        sortDir={blockedListSortDir}
                        onSort={handleBlockedListSort}
                      >
                        {t('whatsapp.blockReason', 'Engelleme Sebebi')}
                      </FilterableTh>
                      {canUnblock ? <th className="text-center">{t('whatsapp.blockedListAction', 'İşlem')}</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {pagedBlockedConversations.length === 0 ? (
                      <TableEmptyStateRows columnCount={canUnblock ? 5 : 4} message={t('common.noResults', 'Sonuç bulunamadı.')} />
                    ) : pagedBlockedConversations.map((row, index) => (
                      <tr key={row.item.citizenConversationId}>
                        <td className="text-center text-xs font-bold text-slate-400 tabular-nums">
                          {(blockedListCurrentPage - 1) * blockedListPageSize + index + 1}
                        </td>
                        <td className="text-center">
                          <div className="flex min-w-0 items-center justify-center gap-1.5">
                            <Ban className="size-3 shrink-0 text-red-600" aria-hidden="true" />
                            <span className="whatsapp-blocked-list-citizen-name truncate text-sm font-semibold leading-snug text-slate-900">
                              {row.primaryName}
                            </span>
                          </div>
                          {row.phoneLabel ? (
                            <div className="whatsapp-blocked-list-citizen-phone truncate pt-1 text-center text-[0.75rem] font-semibold leading-snug text-slate-900">{row.phoneLabel}</div>
                          ) : null}
                        </td>
                        <td className="text-center">
                          {row.blockerName || row.blockerWhen ? (
                            <div className="whatsapp-blocked-list-blocker-meta min-w-0">
                              <div className="flex min-w-0 items-center justify-center gap-1.5">
                                <User className="size-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                                <span className="truncate text-sm font-semibold leading-snug text-slate-900">{row.blockerName || '—'}</span>
                              </div>
                              {row.blockerWhen ? (
                                <div className="truncate pt-1 text-center text-[0.75rem] font-semibold leading-snug text-slate-500">{row.blockerWhen}</div>
                              ) : null}
                            </div>
                          ) : '—'}
                        </td>
                        <td className="whitespace-pre-wrap break-words text-sm text-slate-700">{row.reasonText || '—'}</td>
                        {canUnblock ? (
                          <td className="actions-cell">
                            <div className="whatsapp-blocked-list-actions flex justify-center">
                              <Button
                                type="button"
                                size="sm"
                                variant="secondary"
                                onClick={() => confirmUnblock(row.item.citizenConversationId)}
                              >
                                {t('whatsapp.unblockAction', 'Engeli Kaldır')}
                              </Button>
                            </div>
                          </td>
                        ) : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <TablePagination
                className="mt-3 border-t border-slate-200 pt-2"
                totalCount={blockedListTotalCount}
                pageSize={blockedListPageSize}
                currentPage={blockedListCurrentPage}
                onPageSizeChange={setBlockedListPageSize}
                onPageChange={setBlockedListPage}
                pageSizeOptions={BLOCKED_LIST_PAGE_SIZE_OPTIONS}
              />
              </>
            )}
          </div>
        </ModalBackdrop>,
        document.body,
      ) : null}
      <ConfirmDialog state={unblockConfirm} onClose={() => setUnblockConfirm(null)} />

      {requestModalMessage ? (
        <Suspense fallback={null}>
          <LazyCitizenRequestModal
            message={requestModalMessage}
            departments={departments}
            editJobId={requestModalEditJobId}
            forceNewRequest={requestModalForceNew}
            citizenConversationId={selectedId}
            onClose={() => {
              setRequestModalMessage(null)
              setRequestModalEditJobId(null)
              setRequestModalForceNew(false)
            }}
            onCreated={handleRequestCreated}
          />
        </Suspense>
      ) : null}
    </div>
  )
}
