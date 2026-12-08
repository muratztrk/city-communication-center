import type { TFunction } from 'i18next'
import { getEffectiveUserRoles } from '../lib/rolePageAccess'
import { isJobDueDateOverdue, shouldShowJobOverdueLabel } from './dateTimePicker'
import { formatOverdueInProgressStatus, type GridStatusTone } from './localization'
import { isOpenPlannedJob, plannedStatusLabel } from './plannedJob'
import { formatDirectoryPhone } from './phoneDisplay'

export function isCitizenRequestJob(job: {
  requestType?: string | null
  sourceType?: string | null
  citizenRequestNumber?: number | null
}): boolean {
  return job.requestType === 'Citizen'
    || job.sourceType === 'SocialMessage'
    || job.sourceType === 'CitizenRequest'
    || job.sourceType === 'EDevlet'
    || (job.citizenRequestNumber != null && job.citizenRequestNumber > 0)
}

export function hasCitizenAddress(fields: {
  neighborhood?: string | null
  street?: string | null
  streetNo?: string | null
  openAddress?: string | null
}): boolean {
  return [fields.neighborhood, fields.street, fields.streetNo, fields.openAddress].some(value => Boolean(value?.trim()))
}

/** e-Devlet Talep/Öneri (Bilgilendirilme değil). */
export function isEdevletTalepOneri(job: { sourceType?: string | null; title?: string | null }): boolean {
  return job.sourceType === 'EDevlet'
    && !(job.title ?? '').toLocaleLowerCase('tr').includes('bilgilendirilme')
}

/** Vatandaş talebinde konum/oluşturan başlığı (#2627). */
export function requestLocationFieldLabel(
  job: { requestType?: string | null; sourceType?: string | null },
  t: TFunction,
): string {
  return isCitizenRequestJob(job)
    ? t('jobs.detail.requestRouter', 'Talebi Yönlendiren')
    : t('jobs.detail.requestLocationCreator', 'Talep Yeri / Oluşturan')
}

const TERMINAL_TASK_STATUSES = new Set(['Completed', 'Cancelled', 'Rejected'])

/** Açık (terminal olmayan) görev sayısı — Mesaj Onayı reopen sonrası İşleme Alındı için. */
export function countOpenWorkTasks(job: {
  taskCount?: number
  tasks?: { currentStatus?: string }[] | null
}): number {
  if (job.tasks) {
    return job.tasks.filter(task => !TERMINAL_TASK_STATUSES.has(task.currentStatus ?? '')).length
  }
  return job.taskCount ?? 0
}

type CitizenRequestStatusSource = {
  status: string
  dueDateUtc?: string | null
  hadOverdueDueDate?: boolean
  completedAtUtc?: string | null
  updatedAtUtc?: string | null
  taskCount?: number
  tasks?: { currentStatus?: string }[]
  targetApprovedAtUtc?: string | null
  departments?: { role: string; decidedAtUtc?: string | null }[] | null
  plannedAtUtc?: string | null
}

/** Hedef birim yöneticisi onay anı — Yapılmakta grid tarihi (#3902/#3904). */
export function resolveTargetManagerApprovedAtUtc(job: {
  targetApprovedAtUtc?: string | null
  departments?: { role: string; decidedAtUtc?: string | null }[] | null
}): string | null {
  if (job.targetApprovedAtUtc) return job.targetApprovedAtUtc
  const dates = (job.departments ?? [])
    .filter(department => department.role === 'Target' && department.decidedAtUtc)
    .map(department => department.decidedAtUtc as string)
    .sort()
  return dates[0] ?? null
}

/** Vatandaş talebi Yapılmakta (açık görev var; gecikmiş dahil, #2872). */
export function isCitizenInProgressState(job: CitizenRequestStatusSource): boolean {
  return job.status === 'Active' && countOpenWorkTasks(job) > 0
}

/** Vatandaş talebi henüz onaylanmadı / açık görev yok — gecikse bile İşleme Alındı (#2805). */
export function isCitizenProcessingReceivedState(job: CitizenRequestStatusSource): boolean {
  if (job.status === 'Completed'
    || job.status === 'Cancelled'
    || job.status === 'Rejected'
    || job.status === 'RevisionRequested') {
    return false
  }
  const openTasks = countOpenWorkTasks(job)
  if (job.status === 'PendingExternalApproval' || job.status === 'PendingOwnerApproval') return true
  if (job.status === 'Active' && openTasks === 0) return true
  return false
}

/** Grid + detay: geciken İşleme Alındı tek satır (#2918). */
export function formatProcessingReceivedOverdueStatus(t: TFunction): string {
  return `${t('social.requestStatus.processingReceived', 'İşleme Alındı')} (${t('jobs.statusLabel.overdue', 'Geciken')})`
}

/** Grid Durum: İşleme Alındı + son tarih geçmiş → alt satır `(Geciken)` (#2819 / #2880).
 *  Son Tarih pill ile aynı: saat dilimine bakmadan `dueDateUtc < now`.
 *  PendingExternalApproval satırında takvim-günü kuralı kullanma — aynı gün geçmiş saat kırmızı pill olur. */
export function isCitizenProcessingReceivedOverdue(job: CitizenRequestStatusSource): boolean {
  if (!isCitizenProcessingReceivedState(job)) return false
  return shouldShowJobOverdueLabel(job)
}

export function getCitizenRequestStatusLabel(
  t: TFunction,
  job: CitizenRequestStatusSource,
): string {
  if (isOpenPlannedJob(job)) return t('jobs.statusLabel.planned', 'Plana Alındı')
  if (job.status === 'Completed') return t('jobs.statusLabel.completed', 'Tamamlanan')
  if (job.status === 'Cancelled') return t('jobs.statusLabel.cancelled', 'İptal')
  if (job.status === 'Rejected') return t('jobs.statusLabel.rejected', 'Reddedildi')
  if (job.status === 'RevisionRequested') return t('jobs.statusLabel.returned', 'İade Edildi')
  if (isCitizenProcessingReceivedState(job)) {
    if (isCitizenProcessingReceivedOverdue(job)) {
      return formatProcessingReceivedOverdueStatus(t)
    }
    return t('social.requestStatus.processingReceived', 'İşleme Alındı')
  }
  if (shouldShowJobOverdueLabel(job)) {
    return formatOverdueInProgressStatus(t)
  }

  const taskCount = countOpenWorkTasks(job)
  if (job.status === 'Active' && taskCount > 0) {
    return t('jobs.statusLabel.inProgress', 'Yapılmakta')
  }

  return t('social.requestStatus.processingReceived', 'İşleme Alındı')
}

/** Detay popup: Gecikti mi? Evet + İşleme Alındı → `İşleme Alındı (Geciken)` (#2978/#2918). */
export function getCitizenRequestDetailStatusLabel(
  t: TFunction,
  job: CitizenRequestStatusSource,
): string {
  if (isOpenPlannedJob(job)) return plannedStatusLabel(t, shouldShowJobOverdueLabel(job))
  return getCitizenRequestStatusLabel(t, job)
}

/** Grid Durum hücresi alt satır tarihi — İşleme Alındı / Yapılmakta dahil (#3896). */
export function getCitizenGridStatusDateUtc(job: CitizenRequestStatusSource & {
  completedAtUtc?: string | null
  updatedAtUtc?: string | null
  createdAtUtc?: string | null
}): string | null {
  if (job.status === 'Completed') {
    return job.completedAtUtc ?? null
  }

  if (job.status === 'Cancelled' || job.status === 'Rejected') {
    return job.updatedAtUtc ?? null
  }

  if (isCitizenInProgressState(job)) {
    return resolveTargetManagerApprovedAtUtc(job) ?? job.updatedAtUtc ?? job.createdAtUtc ?? null
  }

  if (isCitizenProcessingReceivedState(job)) {
    return job.updatedAtUtc ?? job.createdAtUtc ?? null
  }

  return null
}

/** Birim içi/dışı grid Durum alt tarihi — Onay Bekleyen hariç (#4008). */
export function getUnitGridStatusDateUtc(job: {
  status: string
  completedAtUtc?: string | null
  updatedAtUtc?: string | null
  createdAtUtc?: string | null
  ownerDecidedAtUtc?: string | null
}): string | null {
  if (job.status === 'PendingOwnerApproval' || job.status === 'PendingExternalApproval') {
    return null
  }
  if (job.status === 'Completed') return job.completedAtUtc ?? job.updatedAtUtc ?? job.createdAtUtc ?? null
  if (job.status === 'Active' || job.status === 'Assigned' || job.status === 'InProgress') {
    return job.ownerDecidedAtUtc ?? job.updatedAtUtc ?? job.createdAtUtc ?? null
  }
  return job.updatedAtUtc ?? job.createdAtUtc ?? null
}

/** Aktif (İşleme Alındı / Yapılmakta) tarih, pill yazı rengini alır — koyu turkuaz/turuncu pill'de beyaz (#3896 r2). */
export function getCitizenGridStatusDateFooterClass(status: string): string {
  if (status === 'Completed') return 'text-emerald-700'
  if (status === 'Cancelled' || status === 'Rejected') return 'text-red-700'
  return 'text-inherit'
}

export function getCitizenRequestStatusTone(job: CitizenRequestStatusSource): GridStatusTone {
  if (isOpenPlannedJob(job)) return 'planned'
  if (job.status === 'Completed') return 'completed'
  if (job.status === 'Cancelled') return 'cancelled'
  if (job.status === 'Rejected') return 'rejected'
  if (job.status === 'RevisionRequested') return 'neutral'
  if (isCitizenProcessingReceivedState(job)) return 'processingReceived'
  if (isJobDueDateOverdue({ status: job.status, dueDateUtc: job.dueDateUtc })) return 'overdue'
  if (job.status === 'Active' && countOpenWorkTasks(job) > 0) return 'inProgress'
  return 'processingReceived'
}

export function formatCitizenRequestNumber(
  message: {
    citizenRequestNumber?: number | null
    citizenRequestNumberYear?: number | null
    receivedAtUtc?: string | null
    createdAtUtc?: string | null
  },
  locale: string,
): string {
  const fallbackDate = message.receivedAtUtc ?? message.createdAtUtc
  const year = message.citizenRequestNumberYear
    ?? (fallbackDate ? new Date(fallbackDate).getFullYear() : new Date().getFullYear())
  if (message.citizenRequestNumber != null) {
    return `VT-${year}-${message.citizenRequestNumber}`
  }
  return locale.startsWith('tr') ? `VT-${year}-Onay Bekleyen` : `VT-${year}-Pending Approval`
}

export function formatCitizenPhoneDisplay(value: string | null | undefined): string {
  return formatDirectoryPhone(value) || '—'
}

export function shouldShowCitizenTargetApprovalDate(job: {
  requestType?: string | null
  sourceType?: string | null
  createdByRoleCode?: string | null
  status?: string | null
  completedAtUtc?: string | null
  cancelReason?: string | null
  taskCount?: number
  tasks?: { taskId?: string }[]
  departments?: { role: string; approvalStatus?: string | null; decidedAtUtc?: string | null }[]
}): boolean {
  // "Hedef Birim Yöneticisi Onay Tarihi" vatandaş ve birim dışı taleplerde
  // görünür; birim içi taleplerde hiç gösterilmez (card #1357).
  if (job.requestType === 'InternalUnit') {
    return false
  }
  if (!isCitizenRequestJob(job) && job.requestType !== 'ExternalUnit') {
    return false
  }
  // Yönetici tarafından oluşturulan birim dışı taleplerde adım onay öncesinde de gri
  // "Onay Bekleyen" olarak durur; hedef yönetici onaylayınca yeşile döner (card #1345).
  if (!isCitizenRequestJob(job) && job.createdByRoleCode === 'Manager') {
    return true
  }
  const target = job.departments?.find(department => department.role === 'Target')
  if (target?.approvalStatus !== 'Approved' || !target.decidedAtUtc) {
    return false
  }
  const taskCount = job.taskCount ?? job.tasks?.length ?? 0
  if (taskCount > 0) return true
  // Mesaj Onayı "Talep Durumunu Değiştir" sonrası Active + (completedAtUtc|cancelReason):
  // görev henüz yok/atanmamış olsa da gerçek hedef onayı timeline + Talep Bilgileri'nde kalsın
  // (card #6a6aecbc / Round 579). Otomatik damga + hiç görev yokken yanlış onaycı gösterme
  // riski yalnızca bu reopen kapsamıyla sınırlı.
  if (!isCitizenRequestJob(job) || job.status !== 'Active') return false
  return Boolean(job.completedAtUtc) || Boolean(job.cancelReason?.trim())
}

export function resolveCitizenWhatsAppPhone(
  job: { citizenPhone?: string | null },
  social?: {
    citizenPhone?: string | null
    citizenHandle?: string | null
    whatsAppPhone?: string | null
  } | null,
): string | null {
  for (const candidate of [job.citizenPhone, social?.citizenPhone, social?.whatsAppPhone, social?.citizenHandle]) {
    const digits = (candidate ?? '').replace(/\D/g, '')
    if (digits.length === 10) return digits
    if (digits.length === 12 && digits.startsWith('90')) return digits.slice(2)
    if (digits.length >= 10) return digits.slice(-10)
  }
  return null
}

export function canShowCitizenWhatsAppConversation(
  job: {
    requestType?: string | null
    sourceType?: string | null
    sourceRefId?: string | null
    sourceChannel?: string | null
    sourceSocialMessageId?: string | null
    citizenPhone?: string | null
    status?: string | null
  },
  social?: {
    socialMessageId?: string | null
    citizenPhone?: string | null
    citizenHandle?: string | null
    whatsAppPhone?: string | null
    channel?: string | null
  } | null,
  viewer?: { role?: string; additionalRoles?: string[] } | null,
): boolean {
  if (!isCitizenRequestJob(job)) return false
  if (job.sourceType === 'EDevlet' || job.sourceChannel === 'EDevlet') return false

  const resolvedChannel = social?.channel ?? job.sourceChannel ?? null
  const hasSocialSource = job.sourceType === 'SocialMessage' && Boolean(job.sourceRefId)
  const hasLinkedSocial = Boolean(job.sourceSocialMessageId ?? social?.socialMessageId)
  // Flash önleme: SocialMessage kaynağında kanal yüklenmeden Yazışmaya Git gösterme (#2101/#2107).
  if (hasSocialSource && !resolvedChannel) return false
  if (!hasSocialSource && !hasLinkedSocial && !resolvedChannel && resolveCitizenWhatsAppPhone(job, social) == null) {
    return false
  }

  const channel = (resolvedChannel ?? '').toLocaleLowerCase('tr')
  if (channel === 'phone' || channel === 'call' || channel === 'çağrı' || channel === 'cagri') {
    return false
  }

  // Tamamlandı / İptal: Staff (Standart) görmez; Manager/Sorumlu, VTY, Operator ve SystemAdmin görür (#3236).
  const status = (job.status ?? '').toLocaleLowerCase('tr')
  if (status === 'completed' || status === 'cancelled') {
    const roles = getEffectiveUserRoles(viewer)
    const canSeeWhenTerminal = roles.some(role =>
      role === 'SystemAdmin'
      || role === 'Operator'
      || role === 'Manager'
      || role === 'CitizenRequestManager')
    if (!canSeeWhenTerminal) {
      return false
    }
  }

  if (hasSocialSource || hasLinkedSocial) return true
  if (social?.socialMessageId) return true
  return resolveCitizenWhatsAppPhone(job, social) != null
}

export function buildWhatsAppConversationUrl(job: {
  sourceType?: string | null
  sourceRefId?: string | null
  citizenPhone?: string | null
  createdAtUtc?: string | null
}, social?: {
  citizenPhone?: string | null
  citizenHandle?: string | null
  whatsAppPhone?: string | null
  socialMessageId?: string | null
} | null): string | null {
  if (!isCitizenRequestJob(job)) return null

  const localDigits = resolveCitizenWhatsAppPhone(job, social)
  const phone = localDigits
    ? (localDigits.length === 10 ? `90${localDigits}` : localDigits)
    : null
  if (!phone) return null

  const params = new URLSearchParams({ phone })
  if (job.sourceType === 'SocialMessage' && job.sourceRefId) {
    params.set('messageId', job.sourceRefId)
  }
  if (job.createdAtUtc) {
    params.set('at', job.createdAtUtc)
  }
  return `/whatsapp?${params.toString()}`
}

export function buildCitizenRequestUrl(options: {
  socialMessageId: string
  editJobId?: string | null
  returnTo?: 'whatsapp' | 'social'
}): string {
  const params = new URLSearchParams({
    kind: 'citizen',
    socialMessageId: options.socialMessageId,
  })
  if (options.editJobId) params.set('editJobId', options.editJobId)
  if (options.returnTo) params.set('returnTo', options.returnTo)
  return `/requests/new?${params.toString()}`
}
