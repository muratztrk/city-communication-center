import { isModuleUsable } from './licenseModules'
import type { LicenseModuleKey } from '../types/platform'

export const ROLE_CODES = ['SystemAdmin', 'Manager', 'CitizenRequestManager', 'Operator', 'Staff', 'Reporter', 'EDevletActivityPlan'] as const

export type RoleCode = typeof ROLE_CODES[number]

export const PAGE_ACCESS_ITEMS = [
  { key: 'dashboard', path: '/dashboard', labelKey: 'nav.dashboard' },
  { key: 'createRequest', path: '/requests/new', labelKey: 'nav.createRequest' },
  { key: 'createRoutineTask', path: '/routine-tasks/new', labelKey: 'nav.createRoutineTask' },
  { key: 'myTasks', path: '/my-tasks', labelKey: 'nav.myTasks' },
  { key: 'departmentTasks', path: '/department-tasks', labelKey: 'nav.departmentTasks' },
  { key: 'myRequests', path: '/my-requests', labelKey: 'nav.myRequests' },
  { key: 'incomingRequests', path: '/incoming-requests', labelKey: 'nav.incomingRequests' },
  { key: 'outgoingRequests', path: '/outgoing-requests', labelKey: 'nav.outgoingRequests' },
  { key: 'citizenMessageApproval', path: '/citizen-message-approval', labelKey: 'nav.citizenMessageApproval' },
  { key: 'smsDeliveryApproval', path: '/sms-delivery-approval', labelKey: 'nav.smsDeliveryApproval' },
  { key: 'edevletReplyApproval', path: '/edevlet-reply-approval', labelKey: 'nav.edevletReplyApproval' },
  { key: 'social', path: '/social', labelKey: 'nav.social' },
  { key: 'returnedCitizenRequests', path: '/returned-citizen-requests', labelKey: 'nav.returnedCitizenRequests' },
  { key: 'whatsappMessageApprovalLogs', path: '/whatsapp-message-approval-logs', labelKey: 'nav.whatsappMessageApprovalLogs' },
  { key: 'citizenRequestMap', path: '/citizen-request-map', labelKey: 'nav.citizenRequestMap' },
  { key: 'citizenDirectory', path: '/citizen-directory', labelKey: 'nav.citizenDirectory' },
  { key: 'display', path: '/display', labelKey: 'nav.display' },
  { key: 'settings', path: '/settings', labelKey: 'nav.settings' },
  { key: 'audit', path: '/audit', labelKey: 'nav.audit' },
  { key: 'users', path: '/users', labelKey: 'nav.users' },
  { key: 'departments', path: '/departments', labelKey: 'nav.departments' },
  { key: 'edevletActivityPlan', path: '/edevlet/activity-plan', labelKey: 'nav.edevletActivityPlan' },
  { key: 'edevletActivityPlansList', path: '/edevlet/activity-plans', labelKey: 'nav.edevletActivityPlansList' },
] as const

export type PageAccessKey = typeof PAGE_ACCESS_ITEMS[number]['key']
export type RolePageAccessMatrix = Record<RoleCode, Record<PageAccessKey, boolean>>

/** Pages configurable under the e-Devlet Günlük Faaliyet Planı role column. */
export const EDEVLET_ROLE_PAGE_KEYS = ['edevletActivityPlan', 'edevletActivityPlansList'] as const satisfies readonly PageAccessKey[]

/** Pages for the Vatandaş Talep Yöneticisi role column. */
export const CITIZEN_REQUEST_MANAGER_PAGE_KEYS = [
  'createRequest',
  'createRoutineTask',
  'myTasks',
  'departmentTasks',
  'myRequests',
  'incomingRequests',
  'citizenMessageApproval',
] as const satisfies readonly PageAccessKey[]

/**
 * Sayfa Yetkileri matrisinde yalnız belirli rollere açılabilen sayfalar (#6abf4edaf / #6abf4e04 /
 * #6abf4c5d / #6abf4cca / #6abf4d02 / #6abf4d67 / #6abe80c6). Listedeki roller dışındaki
 * hücreler Pasif + devre dışıdır ve kayıtlı matriste açık olsa bile normalize edilirken kapatılır.
 */
export const PAGE_ROLE_RESTRICTIONS: Partial<Record<PageAccessKey, readonly RoleCode[]>> = {
  audit: ['SystemAdmin'],
  users: ['SystemAdmin'],
  departments: ['SystemAdmin'],
  returnedCitizenRequests: ['SystemAdmin', 'Operator'],
  smsDeliveryApproval: ['SystemAdmin', 'Operator'],
  edevletReplyApproval: ['SystemAdmin', 'Operator'],
  citizenMessageApproval: ['SystemAdmin', 'Manager', 'CitizenRequestManager'],
  social: ['SystemAdmin', 'Operator', 'Reporter'],
  whatsappMessageApprovalLogs: ['SystemAdmin', 'Operator', 'Reporter'],
  citizenRequestMap: ['SystemAdmin', 'Operator', 'Reporter'],
  citizenDirectory: ['SystemAdmin', 'Operator', 'Reporter'],
  display: ['SystemAdmin', 'Manager'],
}

/** Rol bu sayfa için matriste yapılandırılabilir mi (kısıtlama yoksa evet). */
export function isRolePageConfigurable(role: RoleCode, pageKey: PageAccessKey): boolean {
  const allowed = PAGE_ROLE_RESTRICTIONS[pageKey]
  return !allowed || allowed.includes(role)
}

/**
 * Modüler lisans (Trello #WGDYIM79 / #MHrIEwuE): bir sayfa yalnız belirli bir modül lisanslıyken
 * görünür. Haritada olmayan sayfalar (dashboard, createRequest, myTasks, departmentTasks,
 * incomingRequests, citizenMessageApproval, smsDeliveryApproval, departments, users, settings,
 * audit) her iki modülde de ortak/yönetimsel sayfalardır — modül şartı yoktur.
 */
export type PageLicenseRequirement = LicenseModuleKey | readonly LicenseModuleKey[]

export const PAGE_LICENSE_MODULE: Partial<Record<PageAccessKey, PageLicenseRequirement>> = {
  // e-Devlet faaliyet sayfaları citizen VEYA kurum içi lisans açıkken görünür (#3337).
  edevletActivityPlan: ['citizen', 'internal'],
  edevletActivityPlansList: ['citizen', 'internal'],
  social: 'citizen',
  citizenRequestMap: 'citizen',
  citizenDirectory: 'citizen',
  citizenMessageApproval: 'citizen',
  smsDeliveryApproval: 'citizen',
  edevletReplyApproval: 'citizen',
  returnedCitizenRequests: 'citizen',
  whatsappMessageApprovalLogs: 'citizen',
  // Vatandaş İş Takip Sistemi'nde olmamalı (#MHrIEwuE): birim-içi iş takibine özgü sayfalar.
  myRequests: 'internal',
  outgoingRequests: 'internal',
  createRoutineTask: 'internal',
  display: 'internal',
}

export function pageRequiresModule(pageKey: PageAccessKey): PageLicenseRequirement | null {
  return PAGE_LICENSE_MODULE[pageKey] ?? null
}

export function isPageLicenseUsable(pageKey: PageAccessKey): boolean {
  const required = pageRequiresModule(pageKey)
  if (!required) {
    return true
  }
  const modules = typeof required === 'string' ? [required] : required
  return modules.some(module => isModuleUsable(module))
}

/**
 * Vatandaş modülü kapalıyken erişilememesi gereken rota yolları (Anasayfa - Vatandaş vb.).
 */
export function isCitizenLicensedRoute(path: string): boolean {
  return path === '/dashboard'
}

export function canAccessCitizenLicensedRoute(path: string): boolean {
  return !isCitizenLicensedRoute(path) || isModuleUsable('citizen')
}

export const ROLE_PAGE_ACCESS_STORAGE_KEY = 'ccc_role_page_access_matrix'
export const ROLE_PAGE_ACCESS_EVENT = 'ccc-role-page-access-updated'

/** Referans grid (#2243): Ayarlar > Sayfa Yetkileri ekran görüntüsündeki Aktif hücreler. */
const DEFAULT_ALLOWED_PAGES_BY_ROLE: Record<RoleCode, readonly PageAccessKey[]> = {
  SystemAdmin: ['settings', 'audit', 'users', 'departments', 'display'],
  Manager: PAGE_ACCESS_ITEMS
    .map(page => page.key)
    .filter(pageKey =>
      pageKey !== 'citizenDirectory'
      && pageKey !== 'settings'
      && pageKey !== 'edevletActivityPlan'
      && pageKey !== 'edevletActivityPlansList'
      && pageKey !== 'smsDeliveryApproval'
      && pageKey !== 'edevletReplyApproval'
      && pageKey !== 'returnedCitizenRequests'
      && pageKey !== 'whatsappMessageApprovalLogs',
    ),
  CitizenRequestManager: [
    'dashboard',
    ...CITIZEN_REQUEST_MANAGER_PAGE_KEYS,
  ],
  Operator: [
    'dashboard',
    'createRequest',
    'createRoutineTask',
    'departmentTasks',
    'myRequests',
    'smsDeliveryApproval',
    'social',
    'citizenRequestMap',
    'citizenDirectory',
    'returnedCitizenRequests',
    'whatsappMessageApprovalLogs',
    'display',
    'departments',
    'users',
    'audit',
  ],
  Staff: [
    'dashboard',
    'createRequest',
    'createRoutineTask',
    'departmentTasks',
    'social',
    'display',
    'departments',
    'users',
    'audit',
  ],
  Reporter: [
    'dashboard',
    'departmentTasks',
    'social',
    'citizenRequestMap',
    'citizenDirectory',
    'display',
    'departments',
    'users',
    'audit',
  ],
  EDevletActivityPlan: ['edevletActivityPlan', 'edevletActivityPlansList'],
}

export const DEFAULT_ROLE_PAGE_ACCESS: RolePageAccessMatrix = ROLE_CODES.reduce((matrix, role) => {
  matrix[role] = PAGE_ACCESS_ITEMS.reduce((pages, page) => {
    pages[page.key] = DEFAULT_ALLOWED_PAGES_BY_ROLE[role].includes(page.key)
    return pages
  }, {} as Record<PageAccessKey, boolean>)
  return matrix
}, {} as RolePageAccessMatrix)

function isRoleCode(value: string): value is RoleCode {
  return ROLE_CODES.includes(value as RoleCode)
}

export function normalizeRolePageAccessMatrix(input: unknown): RolePageAccessMatrix {
  const source = input && typeof input === 'object' ? input as Partial<RolePageAccessMatrix> : {}
  return ROLE_CODES.reduce((matrix, role) => {
    matrix[role] = PAGE_ACCESS_ITEMS.reduce((pages, page) => {
      const configured = source[role]?.[page.key]
      if (typeof configured === 'boolean') {
        pages[page.key] = configured
      } else if (page.key === 'edevletActivityPlansList' && typeof source[role]?.edevletActivityPlan === 'boolean') {
        pages[page.key] = source[role].edevletActivityPlan
      } else if (page.key === 'incomingRequests') {
        const legacyJobs = (source[role] as Record<string, boolean | undefined> | undefined)?.jobs
        if (typeof legacyJobs === 'boolean') {
          pages[page.key] = legacyJobs
        } else {
          pages[page.key] = DEFAULT_ROLE_PAGE_ACCESS[role][page.key]
        }
      } else {
        pages[page.key] = DEFAULT_ROLE_PAGE_ACCESS[role][page.key]
      }
      return pages
    }, {} as Record<PageAccessKey, boolean>)
    // Anasayfa yalnız Sistem Yöneticisi için zorunlu kapalı (card #2249); diğer roller
    // allow-list'ten gelir — E-Devlet rolünde Anasayfa varsayılan Pasif (#2243 reopen).
    // SystemAdmin'in varsayılan açılış sayfası Ayarlar'dır (bkz. getDefaultLandingPath).
    if (role === 'SystemAdmin') {
      matrix[role].dashboard = false
    }
    matrix[role].settings = role === 'SystemAdmin'
    for (const page of PAGE_ACCESS_ITEMS) {
      if (!isRolePageConfigurable(role, page.key)) {
        matrix[role][page.key] = false
      }
    }
    if (role === 'EDevletActivityPlan') {
      matrix[role].edevletActivityPlan = true
      matrix[role].edevletActivityPlansList = true
    }
    if (role === 'CitizenRequestManager') {
      matrix[role].incomingRequests = true
      matrix[role].citizenMessageApproval = true
    }
    if (role === 'Operator' || role === 'Staff' || role === 'Reporter') {
      matrix[role].edevletActivityPlan = false
      matrix[role].edevletActivityPlansList = false
      matrix[role].outgoingRequests = false
      matrix[role].citizenMessageApproval = false
      // departmentTasks (Birimdeki Görevler) rol matrisinden yapılandırılabilir (card #2242) — zorla kapatma.
    }
    if (role === 'EDevletActivityPlan') {
      matrix[role].outgoingRequests = false
      // departmentTasks (Birimdeki Görevler) rol matrisinden yapılandırılabilir (card #2242) — zorla kapatma.
    }
    if (role === 'CitizenRequestManager') {
      matrix[role].outgoingRequests = false
      // departmentTasks (Birimdeki Görevler) rol matrisinden yapılandırılabilir (card #1073) — zorla kapatma.
    }
    if (role === 'Manager') {
      // Kayıtlı matriste açık olsa bile Manager Sms Onayı'na girmez (#6a6b6c8e).
      matrix[role].smsDeliveryApproval = false
      matrix[role].edevletReplyApproval = false
      // İade edilen talepler yalnız Operatör sayfasıdır (#3680).
      matrix[role].returnedCitizenRequests = false
    }
    // departmentTasks (Birimdeki Görevler) ve citizenDirectory (Vatandaş Bilgi Listesi) artık
    // rol matrisinden yapılandırılabilir; zorla açma/kapatma yok (card #2242). Varsayılanlar
    // (kayıt yokken) DEFAULT_ROLE_PAGE_ACCESS'te tanımlı.
    return matrix
  }, {} as RolePageAccessMatrix)
}

/** Settings/reset flows need a fresh matrix, never a shared object or stale browser fallback. */
export function createDefaultRolePageAccessMatrix(): RolePageAccessMatrix {
  return normalizeRolePageAccessMatrix(DEFAULT_ROLE_PAGE_ACCESS)
}

export function loadRolePageAccessMatrix(): RolePageAccessMatrix {
  try {
    const stored = window.localStorage.getItem(ROLE_PAGE_ACCESS_STORAGE_KEY)
    return normalizeRolePageAccessMatrix(stored ? JSON.parse(stored) : null)
  } catch {
    return DEFAULT_ROLE_PAGE_ACCESS
  }
}

export function parseRolePageAccessMatrix(value: string | null | undefined): RolePageAccessMatrix | null {
  if (!value) return null
  try {
    return normalizeRolePageAccessMatrix(JSON.parse(value))
  } catch {
    return null
  }
}

export function serializeRolePageAccessMatrix(matrix: RolePageAccessMatrix): string {
  return JSON.stringify(normalizeRolePageAccessMatrix(matrix))
}

export function saveRolePageAccessMatrix(matrix: RolePageAccessMatrix) {
  const normalized = normalizeRolePageAccessMatrix(matrix)
  window.localStorage.setItem(ROLE_PAGE_ACCESS_STORAGE_KEY, JSON.stringify(normalized))
  window.dispatchEvent(new CustomEvent(ROLE_PAGE_ACCESS_EVENT))
}

export function canRoleAccessPage(role: string | undefined, pageKey: PageAccessKey): boolean {
  if (!role) return false
  return canAnyRoleAccessPage([role], pageKey)
}

export function canAnyRoleAccessPage(roles: readonly (string | undefined)[] | undefined, pageKey: PageAccessKey): boolean {
  const effectiveRoles = (roles ?? [])
    .filter((role): role is RoleCode => !!role && isRoleCode(role))

  // Talep Oluştur lisans kapısı (#2368, #4202). Sistem Yöneticisi sayfa matrisinden bağımsız:
  // vatandaş lisansı varsa çağrı talebi, kurum içi lisansı varsa birim içi/dışı.
  if (pageKey === 'createRequest') {
    const citizen = isModuleUsable('citizen')
    const internal = isModuleUsable('internal')
    if (effectiveRoles.includes('SystemAdmin')) {
      return citizen || internal
    }
    if (!internal) {
      return effectiveRoles.includes('Operator') && citizen
    }
  }

  if (!isPageLicenseUsable(pageKey)) {
    return false
  }

  const matrix = loadRolePageAccessMatrix()

  if (EDEVLET_ROLE_PAGE_KEYS.includes(pageKey as typeof EDEVLET_ROLE_PAGE_KEYS[number])) {
    if (effectiveRoles.includes('SystemAdmin')) {
      return matrix.SystemAdmin[pageKey]
    }
    return effectiveRoles.includes('EDevletActivityPlan')
  }

  return effectiveRoles.some(role => matrix[role][pageKey])
}

/** Ekrana Yansıt yalnız Bilgi İşlem birimindeki Birim Yönetici/Sorumluları için açılır (#6abe80c6). */
export const DISPLAY_PAGE_DEPARTMENT_KEYWORD = 'bilgi işlem'

export function isInformationTechnologyDepartment(departmentName: string | null | undefined): boolean {
  return (departmentName ?? '').toLocaleLowerCase('tr').includes(DISPLAY_PAGE_DEPARTMENT_KEYWORD)
}

/**
 * Rol matrisi + sayfaya özgü ek kurallar. Ekrana Yansıt'ta Birim Yöneticisi/Sorumlusu rolü,
 * yalnız adında "Bilgi İşlem" geçen birimdeyse sayfayı görür; Sistem Yöneticisi etkilenmez.
 */
export function canUserAccessPage(
  user: { role?: string; additionalRoles?: string[]; departmentName?: string | null } | null | undefined,
  pageKey: PageAccessKey,
): boolean {
  const roles = getEffectiveUserRoles(user)
  if (!canAnyRoleAccessPage(roles, pageKey)) return false
  if (pageKey === 'display' && !roles.includes('SystemAdmin')) {
    return isInformationTechnologyDepartment(user?.departmentName)
  }
  return true
}

export function getEffectiveUserRoles(user: { role?: string; additionalRoles?: string[] } | null | undefined): string[] {
  if (!user?.role) return []
  const roles = [user.role]
  for (const role of user.additionalRoles ?? []) {
    if (role && !roles.includes(role)) roles.push(role)
  }
  return roles
}

/**
 * Sadece Sistem Yöneticisi yetkisine sahip personelde Anasayfa gizli olduğundan
 * (card #2249) varsayılan açılış sayfası Ayarlar'dır; diğer tüm roller Anasayfa'ya açılır.
 */
export function getDefaultLandingPath(user: { role?: string; additionalRoles?: string[] } | null | undefined): string {
  const roles = getEffectiveUserRoles(user)
  if (roles.length === 1 && roles[0] === 'SystemAdmin') {
    return '/settings'
  }
  if (roles.includes('Operator')) {
    return '/dashboard/birimler'
  }
  if (roles.length === 1 && roles[0] === 'EDevletActivityPlan') {
    return '/edevlet/activity-plan'
  }
  if (roles.includes('Reporter')) {
    if (isModuleUsable('citizen')) {
      return '/dashboard'
    }
    return '/citizen-directory'
  }
  if (!isModuleUsable('citizen')) {
    return '/dashboard/birimler'
  }
  return '/dashboard'
}
