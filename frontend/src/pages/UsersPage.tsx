import type { FormEvent } from 'react'
import type { TFunction } from 'i18next'
import { Eye, EyeOff, PenLine, Search, Trash2, Users } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useSortable } from '../hooks/useSortable'
import { ClearPieFilterLink } from '../components/ui/ClearPieFilterLink'
import { FilterableTh } from '../components/ui/FilterableTh'
import { useColumnFilters } from '../hooks/useColumnFilters'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'
import { invalidateDepartments, invalidateUsers } from '../api/cacheInvalidation'
import { AutocompleteField } from '../components/forms/AutocompleteField'
import { Button } from '../components/ui/button'
import { emitPageToast } from '../components/ui/pageToast'
import { ConfirmDialog } from '../components/ui/confirm-dialog'
import type { ConfirmDialogState } from '../components/ui/confirm-dialog'
import { MultiSelectDropdown } from '../components/ui/multi-select-dropdown'
import { SingleSelectDropdown } from '../components/ui/single-select-dropdown'
import { StatusPill } from '../components/ui/status-pill'
import { TableEmptyStateRows } from '../components/ui/table-empty-state-rows'
import { TablePagination } from '../components/ui/table-pagination'
import { useAuth } from '../context/AuthContext'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useServerPagedGrid } from '../hooks/useServerPagedGrid'
import type { Department, DirectoryUserLookup, User, UserManagementContext } from '../types/platform'
import { getRoleLabel, getUserSourceLabel } from '../utils/localization'
import { uniqueDepartmentsByName } from '../utils/departments'
import { formatTrNationalGrouped, sanitizeMobilePhoneInput } from '../utils/phoneNormalization'

function userStatusLabel(t: TFunction, user: Pick<User, 'isActive' | 'isLocked'>) {
  if (user.isLocked) return t('users.locked', 'Kilitli')
  return user.isActive ? t('users.active') : t('users.inactive')
}

function UserStatusSubtitle({ user, locale, t }: { user: User; locale: string; t: TFunction }) {
  if (user.isLocked) {
    return <>{t('users.failedLoginCount', { count: user.failedLoginCount ?? 0, defaultValue: 'Başarısız Giriş:{{count}}' })}</>
  }
  return <LastSuccessfulLoginStamp value={user.lastSuccessfulLoginAtUtc} locale={locale} emptyLabel={t('users.lastLoginNever', 'Giriş yok')} />
}

function LastSuccessfulLoginStamp({ value, locale, emptyLabel }: { value: string | null | undefined; locale: string; emptyLabel: string }) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const dateRef = useRef<HTMLSpanElement>(null)
  const timeRef = useRef<HTMLSpanElement>(null)
  const [showBullet, setShowBullet] = useState(true)
  const date = value ? new Date(value) : null
  const valid = !!date && !Number.isNaN(date.getTime())

  useLayoutEffect(() => {
    if (!valid) return
    const root = rootRef.current
    const dateEl = dateRef.current
    const timeEl = timeRef.current
    if (!root || !dateEl || !timeEl) return
    const measure = () => {
      const bulletWidth = 16
      setShowBullet(dateEl.offsetWidth + timeEl.offsetWidth + bulletWidth <= root.clientWidth + 1)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [valid, value, locale])

  if (!valid || !date) return <>{emptyLabel}</>
  return (
    <span ref={rootRef} className="flex w-full max-w-full flex-wrap items-center justify-center text-center">
      <span ref={dateRef}>{date.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' })}</span>
      {showBullet
        ? <span aria-hidden="true" className="mx-1.5 inline-block size-[3.5px] shrink-0 rounded-full bg-current opacity-70" />
        : <span className="h-0 basis-full" />}
      <span ref={timeRef}>{date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}</span>
    </span>
  )
}

function formatUserMobileGridDisplay(phone: string | null | undefined): string {
  if (!phone?.trim()) return ''
  const digits = phone.replace(/\D/g, '')
  const national = digits.length >= 10 ? digits.slice(-10) : digits
  return national.startsWith('5') ? formatTrNationalGrouped(national) : phone
}
type CreateMode = 'manual' | 'ldap'

const ADDITIONAL_ROLE_CODES = ['Staff', 'Operator', 'Reporter', 'EDevletActivityPlan', 'CitizenRequestManager', 'SystemAdmin'] as const
const MIN_USER_SEARCH_LENGTH = 3
/** UI-only rol seçeneği — kayıtta Manager'a map (card #1897). */
const SORUMLU_ROLE_OPTION = 'Sorumlu'

function resolvePrimaryRoleCode(roleCode: string): string {
  return roleCode === SORUMLU_ROLE_OPTION ? 'Manager' : roleCode
}

function getAllowedAdditionalRoleCodes(primaryRoleCode: string) {
  const resolvedPrimaryRoleCode = resolvePrimaryRoleCode(primaryRoleCode)
  return ADDITIONAL_ROLE_CODES.filter(roleCode =>
    roleCode !== resolvedPrimaryRoleCode
    && !(resolvedPrimaryRoleCode === 'Manager'
      && (roleCode === 'Staff' || roleCode === 'CitizenRequestManager')),
  )
}

/** Kayıtlı Manager + Responsible listesinde (müdür koltuğu değil) → UI Sorumlu (card #1898). */
function resolveUiRoleCode(user: User, departments: Department[]): string {
  if (user.roleCode !== 'Manager') return user.roleCode
  const dept = departments.find(item => item.departmentId === user.departmentId)
  if (!dept) return 'Manager'
  const isResponsible = (dept.responsibleUserIds ?? []).includes(user.userId)
  const isManagerSeat = dept.managerUserId === user.userId
  if (isResponsible && !isManagerSeat) return SORUMLU_ROLE_OPTION
  return 'Manager'
}

/** Rol menüsü etiketi — Operatör iki satır (card #3403). */
function getUsersRoleMenuLabel(t: TFunction, roleCode: string): string {
  if (roleCode === 'Operator') {
    return t('enum.role.OperatorMenu', 'Vatandaş Talep\nOperatörü')
  }
  return getRoleLabel(t, roleCode)
}

function additionalRoleFormOptions(t: TFunction, primaryRoleCode: string) {
  const allowed = new Set(getAllowedAdditionalRoleCodes(primaryRoleCode))
  // Ek roller: Standart → VTY → Reporter → e-Devlet → Operatör → Sistem Yöneticisi (#3429, #4299).
  const ordered: Array<(typeof ADDITIONAL_ROLE_CODES)[number]> = [
    'Staff',
    'CitizenRequestManager',
    'Reporter',
    'EDevletActivityPlan',
    'Operator',
    'SystemAdmin',
  ]
  return ordered
    .filter(roleCode => allowed.has(roleCode))
    .map(roleCode => ({ value: roleCode, label: getUsersRoleMenuLabel(t, roleCode) }))
}

function primaryRoleFormOptions(t: TFunction) {
  // Sıra: Standart → VTY → Müdür → Sorumlu → Operatör → Reporter → e-Devlet → SystemAdmin (#3558).
  const ordered: Array<{ value: string; label: string }> = [
    { value: 'Staff', label: getUsersRoleMenuLabel(t, 'Staff') },
    { value: 'CitizenRequestManager', label: getUsersRoleMenuLabel(t, 'CitizenRequestManager') },
    { value: 'Manager', label: getUsersRoleMenuLabel(t, 'Manager') },
    { value: SORUMLU_ROLE_OPTION, label: t('enum.role.Sorumlu', 'Sorumlu') },
    { value: 'Operator', label: getUsersRoleMenuLabel(t, 'Operator') },
    { value: 'Reporter', label: getUsersRoleMenuLabel(t, 'Reporter') },
    { value: 'EDevletActivityPlan', label: getUsersRoleMenuLabel(t, 'EDevletActivityPlan') },
    { value: 'SystemAdmin', label: getUsersRoleMenuLabel(t, 'SystemAdmin') },
  ]
  return ordered
}

const DEFAULT_USER_FORM = {
  username: '',
  displayName: '',
  email: '',
  password: '',
  passwordConfirm: '',
  title: '',
  phone: '',
  mobilePhone: '',
  departmentId: '',
  additionalDepartmentIds: [] as string[],
  roleCode: 'Staff',
  additionalRoleCodes: [] as string[],
  isActive: true,
  externalIdentityId: null as string | null,
}

function readCreateMode(value: string | null, capabilities: UserManagementContext | null): CreateMode {
  if (value === 'manual' && capabilities?.localUsersEnabled) {
    return 'manual'
  }

  // Varsayılan: LDAP (card #r449).
  if (capabilities?.ldapEnabled) {
    return 'ldap'
  }

  return 'manual'
}

/** LDAP description (Title) içinde "Müdür" geçiyorsa rol Müdür (card #1789). */
function titleImpliesManager(title: string | null | undefined): boolean {
  return (title ?? '').toLocaleLowerCase('tr').includes('müdür')
}

async function resolveGridUsers(
  loadGrid: ReturnType<typeof useServerPagedGrid>['loadGrid'],
  page: number,
  pageSize: number,
  search: string,
  filters: Record<string, string>,
  sortKey: string | null,
  sortDir: string | null,
) {
  return loadGrid(
    () => api.getUsers(),
    grid => api.getUsersGrid(grid),
    { page, pageSize, search, filters, sortKey, sortDir },
  )
}

export function UsersPage() {
  const { t, i18n } = useTranslation()
  const locale = i18n.language?.toLowerCase().startsWith('en') ? 'en-GB' : 'tr-TR'
  const queryClient = useQueryClient()
  const { user: currentUser } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [users, setUsers] = useState<User[]>([])
  const [gridUsers, setGridUsers] = useState<User[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [usersPageSize, setUsersPageSize] = useState(10)
  const [usersPage, setUsersPage] = useState(1)
  const [userSearchText, setUserSearchText] = useState('')
  const { trustedNetwork, serverPaged, serverTotalCount, loadGrid } = useServerPagedGrid()
  const { sortKey: usersSortKey, sortDir: usersSortDir, toggleSort: toggleUsersSort, sortItems: sortUsers } = useSortable()
  const { filters: userFilters, setFilter: setUserFilter, clearFilters: clearUserFilters, matchesFilters: userMatchesFilters, hasActiveFilters: hasActiveUserColumnFilters } = useColumnFilters()
  const [managementContext, setManagementContext] = useState<UserManagementContext | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [newUser, setNewUser] = useState(DEFAULT_USER_FORM)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showNewPasswordConfirm, setShowNewPasswordConfirm] = useState(false)
  const [editingUserId, setEditingUserId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({
    username: '',
    displayName: '',
    title: '',
    email: '',
    mobilePhone: '',
    departmentId: '',
    additionalDepartmentIds: [] as string[],
    roleCode: '',
    additionalRoleCodes: [] as string[],
    isActive: true,
  })
  const [directoryQuery, setDirectoryQuery] = useState('')
  const [directoryResults, setDirectoryResults] = useState<DirectoryUserLookup[]>([])
  const [selectedDirectoryUser, setSelectedDirectoryUser] = useState<DirectoryUserLookup | null>(null)
  const [directorySearchLoading, setDirectorySearchLoading] = useState(false)
  const [directorySyncLoading, setDirectorySyncLoading] = useState(false)
  const [directorySyncMessage, setDirectorySyncMessage] = useState<string | null>(null)
  const [localUserQuery, setLocalUserQuery] = useState('')
  const [selectedLocalUserId, setSelectedLocalUserId] = useState<string | null>(null)
  const [addAllLdapLoading, setAddAllLdapLoading] = useState(false)
  const [deleteAllLdapLoading, setDeleteAllLdapLoading] = useState(false)
  /** LDAP'ta birim alanı boş kullanıcılar — buton sağındaki dropdown (card #1752). */
  const [ldapUsersWithoutDepartment, setLdapUsersWithoutDepartment] = useState<DirectoryUserLookup[]>([])
  const [ldapUsersWithoutDepartmentValue, setLdapUsersWithoutDepartmentValue] = useState('')
  const [ldapDailySyncEnabled, setLdapDailySyncEnabled] = useState(false)
  const [ldapDailySyncTime, setLdapDailySyncTime] = useState('02:00')
  const [ldapDailySyncSaving, setLdapDailySyncSaving] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null)

  const canManageUsers = currentUser?.role === 'SystemAdmin'
  const showForm = searchParams.get('create') === '1'
  const createMode = readCreateMode(searchParams.get('mode'), managementContext)
  const debouncedDirectoryQuery = useDebouncedValue(directoryQuery)
  const shouldSearchDirectory = showForm
    && createMode === 'ldap'
    && !!managementContext?.ldapEnabled
    && debouncedDirectoryQuery.trim().length >= 3

  const getDepartmentManager = (departmentId: string, excludeUserId?: string): User | undefined => {
    if (!departmentId) return undefined
    const dept = departments.find(item => item.departmentId === departmentId)
    if (dept?.managerUserId && dept.managerUserId !== excludeUserId) {
      return users.find(u => u.userId === dept.managerUserId)
    }
    const responsibleIds = new Set(dept?.responsibleUserIds ?? [])
    // Sorumlu (ResponsibleUserIds) müdür kontenjanına sayılmaz (card #1898).
    return users.find(u =>
      u.departmentId === departmentId
      && u.roleCode === 'Manager'
      && u.userId !== excludeUserId
      && !responsibleIds.has(u.userId))
  }

  const getUserDepartmentIds = (item: User): string[] => {
    const ids = new Set<string>([item.departmentId])
    item.departments?.forEach(department => ids.add(department.departmentId))
    return Array.from(ids)
  }

  const loadData = (options?: { silent?: boolean }) => {
    if (trustedNetwork === null) return
    if (!options?.silent) {
      setLoading(true)
    }
    setError('')

    void Promise.all([
      serverPaged
        ? resolveGridUsers(loadGrid, usersPage, usersPageSize, userSearchText, userFilters, usersSortKey, usersSortDir)
        : api.getUsers(),
      serverPaged ? api.getUsers() : Promise.resolve([] as User[]),
      api.getDepartments(),
      canManageUsers ? api.getUserManagementContext() : Promise.resolve<UserManagementContext | null>(null),
    ])
      .then(([loadedUsers, loadedLookupUsers, loadedDepartments, capabilities]) => {
        setGridUsers(loadedUsers)
        setUsers(serverPaged ? loadedLookupUsers : loadedUsers)
        setDepartments(loadedDepartments)
        setManagementContext(capabilities)
      })
      .catch(loadError => setError(loadError instanceof Error ? loadError.message : t('common.error')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let isActive = true
    if (trustedNetwork === null) return

    void Promise.all([
      serverPaged
        ? resolveGridUsers(loadGrid, usersPage, usersPageSize, userSearchText, userFilters, usersSortKey, usersSortDir)
        : api.getUsers(),
      serverPaged ? api.getUsers() : Promise.resolve([] as User[]),
      api.getDepartments(),
      canManageUsers ? api.getUserManagementContext() : Promise.resolve<UserManagementContext | null>(null),
    ])
      .then(([loadedUsers, loadedLookupUsers, loadedDepartments, capabilities]) => {
        if (!isActive) {
          return
        }

        setGridUsers(loadedUsers)
        setUsers(serverPaged ? loadedLookupUsers : loadedUsers)
        setDepartments(loadedDepartments)
        setManagementContext(capabilities)
      })
      .catch(loadError => {
        if (isActive) {
          setError(loadError instanceof Error ? loadError.message : t('common.error'))
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [canManageUsers, t, trustedNetwork, usersPage, usersPageSize, userSearchText, userFilters, usersSortKey, usersSortDir, loadGrid])

  useEffect(() => {
    if (!shouldSearchDirectory) {
      return
    }

    let isActive = true
    setDirectorySearchLoading(true)

    void api.searchDirectoryUsers(debouncedDirectoryQuery.trim())
      .then(results => {
        if (isActive) {
          setDirectoryResults(results)
        }
      })
      .catch(searchError => {
        if (isActive) {
          setError(searchError instanceof Error ? searchError.message : t('common.error'))
        }
      })
      .finally(() => {
        if (isActive) {
          setDirectorySearchLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [debouncedDirectoryQuery, shouldSearchDirectory, t])

  useEffect(() => {
    if (!canManageUsers || !managementContext?.ldapEnabled || !currentUser?.tenantId) {
      return
    }

    let isActive = true
    void api.getTenantLdapSettings(currentUser.tenantId)
      .then(settings => {
        if (!isActive) return
        setLdapDailySyncEnabled(Boolean(settings.dailySyncEnabled))
        setLdapDailySyncTime(settings.dailySyncTime?.trim() || '02:00')
      })
      .catch(loadError => {
        if (isActive) {
          setError(loadError instanceof Error ? loadError.message : t('common.error'))
        }
      })

    return () => {
      isActive = false
    }
  }, [canManageUsers, currentUser?.tenantId, managementContext?.ldapEnabled, t])

  const applyLdapUsersWithoutDepartment = (results: DirectoryUserLookup[]) => {
    setLdapUsersWithoutDepartment(results.filter(item => !item.department?.trim()))
    setLdapUsersWithoutDepartmentValue('')
  }

  useEffect(() => {
    if (!showForm || createMode !== 'ldap' || !managementContext?.ldapEnabled) {
      return
    }

    let isActive = true
    void api.listDirectoryUsers()
      .then(results => {
        if (!isActive) return
        applyLdapUsersWithoutDepartment(results)
      })
      .catch(loadError => {
        if (isActive) {
          setError(loadError instanceof Error ? loadError.message : t('common.error'))
        }
      })

    return () => {
      isActive = false
    }
  }, [showForm, createMode, managementContext?.ldapEnabled, t])

  const localeCompareTr = (left: string, right: string) =>
    left.localeCompare(right, 'tr', { sensitivity: 'base' })

  const sortByOu = (items: DirectoryUserLookup[]) =>
    [...items].sort((left, right) =>
      localeCompareTr(
        (left.organizationalUnit || left.department || left.displayName || '').trim(),
        (right.organizationalUnit || right.department || right.displayName || '').trim(),
      ))

  const sortByDepartmentOrName = (items: DirectoryUserLookup[]) =>
    [...items].sort((left, right) =>
      localeCompareTr(
        (left.department || left.displayName || '').trim(),
        (right.department || right.displayName || '').trim(),
      ))

  type LdapListMetaMode = 'department' | 'ou' | 'none'

  const renderLdapUserList = (title: string, items: DirectoryUserLookup[], metaMode: LdapListMetaMode) => (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</p>
      <ul className="max-h-48 space-y-1.5 overflow-y-auto text-sm text-slate-800 [scrollbar-gutter:stable]">
        {items.map(item => (
          <li key={item.externalIdentityId} className="leading-snug">
            <span className="font-semibold text-slate-950">{item.displayName || item.username}</span>
            {metaMode === 'ou' ? (
              <span className="text-slate-500">
                <span className="text-emerald-600">{' — '}</span>
                {item.organizationalUnit?.trim()
                  ? t('users.addAllLdapMissingOu', { ou: item.organizationalUnit.trim() })
                  : t('users.addAllLdapNoOu')}
              </span>
            ) : null}
            {metaMode === 'department' ? (
              <span className="text-slate-500">
                <span className="text-emerald-600">{' — '}</span>
                {item.department?.trim() || t('users.addAllLdapNoDepartment')}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  )

  const renderLdapUserLists = (...sections: Array<{ title: string; items: DirectoryUserLookup[]; metaMode: LdapListMetaMode } | null>) => {
    const visible = sections.filter((section): section is { title: string; items: DirectoryUserLookup[]; metaMode: LdapListMetaMode } =>
      !!section && section.items.length > 0)
    if (visible.length === 0) {
      return undefined
    }
    return (
      <div className="space-y-3">
        {visible.map(section => (
          <div key={section.title}>
            {renderLdapUserList(section.title, section.items, section.metaMode)}
          </div>
        ))}
      </div>
    )
  }

  const handleLiveLdapUserSync = async () => {
    if (!managementContext?.ldapEnabled) {
      return
    }

    setDirectorySyncLoading(true)
    setDirectorySyncMessage(t('users.liveLdapSyncWorking'))
    setError('')

    try {
      // Bağlı LDAP kullanıcılarının username/ad/ünvan/dahili/e-posta alanlarını güncelle (card #1787).
      const syncResult = await api.syncDirectoryUsers()
      const results = await api.listDirectoryUsers()
      setDirectoryResults(results)
      applyLdapUsersWithoutDepartment(results)
      setDirectorySyncMessage(null)
      invalidateUsers(queryClient)
      loadData()

      const newUsers = sortByDepartmentOrName(results.filter(item => !item.alreadyLinked))
      const updatedUsers = syncResult.updatedUsers ?? []
      const fieldLabel = (field: string) => {
        switch (field) {
          case 'Username': return t('users.columns.username', 'Kullanıcı Adı')
          case 'DisplayName': return t('users.columns.displayName', 'Ad Soyad')
          case 'Email': return t('users.columns.email', 'E-posta')
          case 'Title': return t('users.columns.title', 'Ünvan')
          case 'Phone': return t('users.columns.phone', 'Dahili')
          case 'MobilePhone': return t('users.mobilePhone', 'Cep Telefonu No')
          case 'Department': return t('users.columns.department', 'Birim')
          case 'Role': return t('users.columns.role', 'Rol')
          default: return field
        }
      }
      setConfirmDialog({
        title: t('users.liveLdapSync'),
        titleDivider: true,
        titleCompact: true,
        titleTone: 'success',
        // Tek satır özet — message ile details'ta mükerrer sayım yok (card #1815).
        message: syncResult.updatedCount > 0
          ? t('users.liveLdapSyncUpdated', { count: syncResult.updatedCount })
          : (syncResult.message || t('users.liveLdapSyncDone')),
        details: (
          <>
            {updatedUsers.length > 0 ? (
              <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t('users.liveLdapSyncUpdatedProfiles', 'Güncellenen profiller')}
                </p>
                <ul className="max-h-48 space-y-2 overflow-y-auto text-sm text-slate-800 [scrollbar-gutter:stable]">
                  {updatedUsers.map(user => (
                    <li key={user.userId} className="leading-snug">
                      <span className="font-semibold text-slate-950">{user.displayName}</span>
                      <ul className="mt-1 space-y-0.5 pl-3 text-xs text-slate-600">
                        {user.changes.map((change, idx) => (
                          <li key={`${user.userId}-${change.field}-${idx}`}>
                            <span className="font-medium text-slate-700">{fieldLabel(change.field)}</span>
                            {': '}
                            <span className="text-slate-500">{change.oldValue?.trim() || '—'}</span>
                            <span className="mx-1 text-emerald-600">→</span>
                            <span className="font-medium text-slate-800">{change.newValue?.trim() || '—'}</span>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {newUsers.length > 0
              ? renderLdapUserList(
                  t('users.addAllLdapNewlyPulledTitle', { count: newUsers.length }),
                  newUsers,
                  'department',
                )
              : (
                  <p className="text-sm font-medium text-slate-700">{t('users.liveLdapSyncNoNew')}</p>
                )}
          </>
        ),
        confirmLabel: t('common.exit', 'Çıkış'),
        hideCancel: true,
        variant: 'destructive',
        onConfirm: () => {},
      })
    } catch (syncError) {
      setDirectorySyncMessage(null)
      setError(syncError instanceof Error ? syncError.message : t('common.error'))
    } finally {
      setDirectorySyncLoading(false)
    }
  }

  const handleSaveLdapDailySync = async (nextEnabled = ldapDailySyncEnabled, nextTime = ldapDailySyncTime) => {
    if (!currentUser?.tenantId || ldapDailySyncSaving) {
      return
    }
    if (nextEnabled && !nextTime.trim()) {
      setError(t('users.dailyLdapSyncTimeRequired'))
      return
    }

    setLdapDailySyncSaving(true)
    setError('')
    try {
      await api.updateTenantLdapDailySync(currentUser.tenantId, {
        dailySyncEnabled: nextEnabled,
        dailySyncTime: nextTime.trim() || null,
      })
      setDirectorySyncMessage(t('users.dailyLdapSyncSaved'))
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : t('common.error'))
    } finally {
      setLdapDailySyncSaving(false)
    }
  }

  const handleAddAllLdapUsersClick = async () => {
    if (!managementContext?.ldapEnabled || addAllLdapLoading) {
      return
    }

    setAddAllLdapLoading(true)
    setError('')
    setDirectorySyncMessage(null)

    try {
      // Yalnızca aktif LDAP kullanıcıları (BE filter); ekleme ConfirmDialog Ekle ile (cards #1750/#1757).
      const results = await api.listDirectoryUsers()
      applyLdapUsersWithoutDepartment(results)

      // alreadyLinked: externalId veya sAMAccountName (card #1758).
      const candidates = results.filter(item => !item.alreadyLinked)
      const departmentByKey = new Map(
        departments.map(item => [item.name.trim().toLocaleLowerCase('tr'), item.departmentId] as const),
      )

      // PDO/department dolu → eklenebilir (sistemde yoksa ldapDepartmentName — card #1763).
      // PDO boş → birimi eksik; listede OU (cards #1764/#1765).
      const addable = sortByDepartmentOrName(candidates.filter(item => !!item.department?.trim()))
      const missingDeptUsers = sortByOu(candidates.filter(item => !item.department?.trim()))

      if (candidates.length === 0) {
        setDirectorySyncMessage(t('users.addAllLdapNone'))
        return
      }

      const runBulkAdd = async () => {
        setAddAllLdapLoading(true)
        setError('')
        const createdUsers: DirectoryUserLookup[] = []
        const failedMessages: string[] = []
        try {
          for (const item of addable) {
            const deptName = item.department!.trim()
            const departmentId = departmentByKey.get(deptName.toLocaleLowerCase('tr')) ?? null
            const email = item.email?.trim() || null

            try {
              const created = await api.createUser({
                username: item.username || null,
                displayName: item.displayName || item.username || 'LDAP Kullanıcı',
                email,
                password: null,
                departmentId,
                additionalDepartmentIds: [],
                // Toplu eklemede her zaman Staff gönder; Müdür ünvanını BE kontenjanla yükseltir (card #1824).
                roleCode: 'Staff',
                additionalRoleCodes: [],
                isActive: true,
                sourceType: 'Ldap',
                externalIdentityId: item.externalIdentityId,
                ldapDepartmentName: departmentId ? null : deptName,
                title: item.title?.trim() || null,
                phone: item.phone?.trim() || null,
                mobilePhone: item.mobilePhone?.trim() || null,
              })
              if (created.departmentId) {
                departmentByKey.set(deptName.toLocaleLowerCase('tr'), created.departmentId)
              }
              createdUsers.push(item)
            } catch (createError) {
              const message = createError instanceof Error ? createError.message : t('common.error')
              failedMessages.push(`${item.displayName || item.username}: ${message}`)
            }
          }

          invalidateUsers(queryClient)
          loadData()

          if (createdUsers.length === 0) {
            setError(failedMessages[0] ?? t('common.error'))
            setConfirmDialog({
              title: t('users.addAllLdap'),
              titleDivider: true,
              titleCompact: true,
              titleTone: 'danger',
              message: failedMessages[0] ?? t('common.error'),
              details: failedMessages.length > 1
                ? (
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                      {failedMessages.slice(0, 8).map(line => <li key={line}>{line}</li>)}
                    </ul>
                  )
                : undefined,
              confirmLabel: t('common.exit', 'Çıkış'),
              hideCancel: true,
              variant: 'destructive',
              onConfirm: () => {},
            })
            return
          }

          setDirectorySyncMessage(
            missingDeptUsers.length === 0 && failedMessages.length === 0
              ? t('users.addAllLdapAllSuccess')
              : t('users.addAllLdapSuccess', { count: createdUsers.length }),
          )

          setConfirmDialog({
            title: t('users.addAllLdap'),
            titleDivider: true,
            titleCompact: true,
            titleTone: failedMessages.length > 0 ? 'danger' : 'success',
            message:
              missingDeptUsers.length === 0 && failedMessages.length === 0
                ? t('users.addAllLdapAllSuccess')
                : t('users.addAllLdapSuccess', { count: createdUsers.length }),
            details: (
              <>
                {createdUsers.length > 0
                  ? renderLdapUserList(
                      t('users.addAllLdapNewlyPulledTitle', { count: createdUsers.length }),
                      sortByDepartmentOrName(createdUsers),
                      'none',
                    )
                  : null}
                {failedMessages.length > 0 ? (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-red-600">
                    {failedMessages.slice(0, 8).map(line => <li key={line}>{line}</li>)}
                  </ul>
                ) : null}
              </>
            ),
            confirmLabel: t('common.exit', 'Çıkış'),
            hideCancel: true,
            variant: 'destructive',
            onConfirm: () => {},
          })
        } finally {
          setAddAllLdapLoading(false)
        }
      }

      if (addable.length === 0) {
        setConfirmDialog({
          title: t('users.addAllLdap'),
          titleDivider: true,
          titleCompact: true,
          titleTone: 'danger',
          message: t('users.addAllLdapDepartmentsRequired'),
          details: renderLdapUserLists({
            title: t('users.addAllLdapMissingUsersTitle', { count: missingDeptUsers.length }),
            items: missingDeptUsers,
            metaMode: 'ou',
          }),
          confirmLabel: t('common.exit', 'Çıkış'),
          hideCancel: true,
          variant: 'destructive',
          onConfirm: () => {},
        })
        return
      }

      setConfirmDialog({
        title: t('users.addAllLdap'),
        titleDivider: true,
        titleCompact: true,
        titleTone: missingDeptUsers.length > 0 ? 'danger' : undefined,
        message:
          missingDeptUsers.length > 0
            ? t('users.addAllLdapDepartmentsRequired')
            : t('users.addAllLdapConfirm', { count: addable.length }),
        details: missingDeptUsers.length > 0
          ? renderLdapUserLists(
              {
                title: t('users.addAllLdapMissingUsersTitle', { count: missingDeptUsers.length }),
                items: missingDeptUsers,
                metaMode: 'ou',
              },
              {
                title: t('users.addAllLdapWillAddTitle', { count: addable.length }),
                items: addable,
                metaMode: 'department',
              },
            )
          : undefined,
        confirmLabel: t('common.add', 'Ekle'),
        cancelLabel: t('common.exit', 'Çıkış'),
        cancelVariant: 'destructive',
        variant: 'primary',
        onConfirm: () => void runBulkAdd(),
      })
    } catch (listError) {
      setError(listError instanceof Error ? listError.message : t('common.error'))
    } finally {
      setAddAllLdapLoading(false)
    }
  }

  const handleDeleteAllLdapUsersClick = () => {
    if (!managementContext?.ldapEnabled || deleteAllLdapLoading) {
      return
    }

    setConfirmDialog({
      title: t('users.deleteAllLdap'),
      titleDivider: true,
      titleCompact: true,
      titleTone: 'danger',
      message: t('users.deleteAllLdapConfirm'),
      confirmLabel: t('common.delete', 'Sil'),
      cancelLabel: t('common.cancel', 'İptal'),
      variant: 'destructive',
      onConfirm: () => {
        void (async () => {
          setDeleteAllLdapLoading(true)
          setError('')
          try {
            const result = await api.deleteUnusedLdapUsers()
            invalidateUsers(queryClient)
            loadData()
            setDirectorySyncMessage(
              result.deletedCount > 0
                ? t('users.deleteAllLdapSuccess', { count: result.deletedCount })
                : t('users.deleteAllLdapNone'),
            )
            setConfirmDialog({
              title: t('users.deleteAllLdap'),
              titleDivider: true,
              titleCompact: true,
              titleTone: result.deletedCount > 0 ? 'success' : 'danger',
              message: result.deletedCount > 0
                ? t('users.deleteAllLdapSuccess', { count: result.deletedCount })
                : t('users.deleteAllLdapNone'),
              confirmLabel: t('common.exit', 'Çıkış'),
              hideCancel: true,
              variant: 'destructive',
              onConfirm: () => {},
            })
          } catch (deleteError) {
            setError(deleteError instanceof Error ? deleteError.message : t('common.error'))
          } finally {
            setDeleteAllLdapLoading(false)
          }
        })()
      },
    })
  }

  useEffect(() => {
    if (!managementContext || !showForm) {
      return
    }

    const nextMode = readCreateMode(searchParams.get('mode'), managementContext)
    if (nextMode !== searchParams.get('mode')) {
      const nextSearchParams = new URLSearchParams(searchParams)
      nextSearchParams.set('mode', nextMode)
      setSearchParams(nextSearchParams, { replace: true, preventScrollReset: true })
    }
  }, [managementContext, searchParams, setSearchParams, showForm])

  const updateSearchParams = (updates: Record<string, string | null>) => {
    const nextSearchParams = new URLSearchParams(searchParams)

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null) {
        nextSearchParams.delete(key)
      } else {
        nextSearchParams.set(key, value)
      }
    })

    setSearchParams(nextSearchParams, { replace: true, preventScrollReset: true })
  }

  const resetForm = () => {
    setNewUser(DEFAULT_USER_FORM)
    setShowNewPassword(false)
    setShowNewPasswordConfirm(false)
    setDirectoryQuery('')
    setDirectoryResults([])
    setSelectedDirectoryUser(null)
    setLocalUserQuery('')
    setSelectedLocalUserId(null)
  }

  const closeCreateForm = () => {
    resetForm()
    updateSearchParams({ create: null, mode: null })
  }

  const openCreateForm = () => {
    // Yarım kalan satır düzenlemesini kapat (card #r457).
    setEditingUserId(null)
    const initialMode = managementContext?.ldapEnabled ? 'ldap' : 'manual'
    updateSearchParams({ create: '1', mode: initialMode })
  }

  const switchCreateMode = (nextMode: CreateMode) => {
    resetForm()
    updateSearchParams({ create: '1', mode: nextMode })
  }

  const applyDirectoryUserSelection = (selected: DirectoryUserLookup | null) => {
    setSelectedDirectoryUser(selected)
    if (!selected) {
      setNewUser(current => ({
        ...current,
        username: '',
        displayName: '',
        email: '',
        title: '',
        phone: '',
        mobilePhone: '',
        externalIdentityId: null,
        departmentId: '',
        roleCode: 'Staff',
        additionalDepartmentIds: [],
        additionalRoleCodes: [],
      }))
      return
    }

    setDirectoryQuery(selected.displayName || selected.username)

    let matchedDepartmentId = ''
    if (selected.department) {
      const normalizedLdap = selected.department.toLocaleLowerCase('tr')
      const existing = departments.find(d => d.name.toLocaleLowerCase('tr') === normalizedLdap)
      if (existing) {
        matchedDepartmentId = existing.departmentId
      }
    }

    setNewUser(current => ({
      ...current,
      username: selected.username ?? '',
      displayName: selected.displayName ?? '',
      email: selected.email?.trim() || '-',
      password: '',
      passwordConfirm: '',
      title: selected.title?.trim() ?? '',
      phone: selected.phone?.trim() ?? '',
      mobilePhone: selected.mobilePhone?.trim() ?? '',
      externalIdentityId: selected.externalIdentityId ?? null,
      departmentId: matchedDepartmentId,
      roleCode: titleImpliesManager(selected.title) ? 'Manager' : 'Staff',
      additionalDepartmentIds: [],
      additionalRoleCodes: [],
    }))
  }

  const applyLocalUserSelection = (selected: User | null) => {
    setSelectedLocalUserId(selected?.userId ?? null)
    if (!selected) {
      setNewUser(current => ({
        ...current,
        username: '',
        displayName: '',
        email: '',
        title: '',
        phone: '',
        mobilePhone: '',
        password: '',
        passwordConfirm: '',
        departmentId: '',
        roleCode: 'Staff',
        additionalDepartmentIds: [],
        additionalRoleCodes: [],
        isActive: true,
      }))
      return
    }

    const uiRoleCode = resolveUiRoleCode(selected, departments)
    setNewUser(current => ({
      ...current,
      username: selected.username ?? '',
      displayName: selected.displayName ?? '',
      email: selected.email?.trim() ?? '',
      password: '',
      passwordConfirm: '',
      title: selected.title?.trim() ?? '',
      phone: selected.phone?.trim() ?? '',
      mobilePhone: selected.mobilePhone?.trim() ?? '',
      departmentId: selected.departmentId,
      roleCode: uiRoleCode,
      additionalDepartmentIds: getUserDepartmentIds(selected).filter(id => id !== selected.departmentId),
      additionalRoleCodes: (selected.additionalRoleCodes ?? []).filter(role =>
        getAllowedAdditionalRoleCodes(uiRoleCode).includes(role as typeof ADDITIONAL_ROLE_CODES[number])),
      isActive: selected.isActive,
    }))
  }

  const handleCreateUser = async (event: FormEvent) => {
    event.preventDefault()
    setError('')

    if (createMode === 'manual' && !selectedLocalUserId && newUser.password !== newUser.passwordConfirm) {
      setError(t('users.passwordMismatch'))
      return
    }

    if (createMode === 'manual' && selectedLocalUserId && newUser.password && newUser.password !== newUser.passwordConfirm) {
      setError(t('users.passwordMismatch'))
      return
    }

    const resolvedRoleCode = resolvePrimaryRoleCode(newUser.roleCode)
    if (newUser.roleCode === 'Manager' && newUser.departmentId) {
      const existingManager = getDepartmentManager(newUser.departmentId, selectedLocalUserId ?? undefined)
      if (existingManager) {
        setError(t('users.managerConflict', { name: existingManager.displayName }))
        return
      }
    }

    try {
      const sharedPayload = {
        departmentId: newUser.departmentId,
        additionalDepartmentIds: newUser.additionalDepartmentIds.filter(id => id !== newUser.departmentId),
        roleCode: resolvedRoleCode,
        additionalRoleCodes: newUser.additionalRoleCodes.filter(role => role !== resolvedRoleCode),
        isActive: newUser.isActive,
        skipManagerQuota: newUser.roleCode === SORUMLU_ROLE_OPTION,
        username: newUser.username.trim() || undefined,
        displayName: newUser.displayName.trim(),
        email: newUser.email.trim() === '-' ? null : (newUser.email.trim() || null),
        title: newUser.title.trim() || null,
        phone: newUser.phone.trim() || null,
        mobilePhone: newUser.mobilePhone.trim() || null,
        ...(newUser.password.trim() ? { password: newUser.password } : {}),
      }

      if (createMode === 'manual' && selectedLocalUserId) {
        await api.updateUser(selectedLocalUserId, sharedPayload)
        emitPageToast(t('users.updateSuccess', '{{name}} kullanıcısı güncellendi.', { name: newUser.displayName.trim() || t('users.title') }))
      } else {
        const createdDisplayName = newUser.displayName.trim()
        await api.createUser({
          username: createMode === 'ldap' ? newUser.username || null : newUser.username.trim() || null,
          displayName: newUser.displayName,
          email: !newUser.email.trim() || newUser.email.trim() === '-' ? null : newUser.email.trim(),
          password: createMode === 'manual' ? newUser.password : null,
          departmentId: newUser.departmentId || null,
          additionalDepartmentIds: newUser.additionalDepartmentIds.filter(id => id !== newUser.departmentId),
          roleCode: resolvedRoleCode,
          additionalRoleCodes: newUser.additionalRoleCodes.filter(role => role !== resolvedRoleCode),
          isActive: newUser.isActive,
          skipManagerQuota: newUser.roleCode === SORUMLU_ROLE_OPTION,
          sourceType: createMode === 'ldap' ? 'Ldap' : 'Manual',
          externalIdentityId: createMode === 'ldap' ? newUser.externalIdentityId : null,
          ldapDepartmentName: createMode === 'ldap' ? selectedDirectoryUser?.department ?? null : null,
          title: newUser.title.trim() || null,
          phone: newUser.phone.trim() || null,
          mobilePhone: newUser.mobilePhone.trim() || null,
        })
        if (createMode === 'manual') {
          emitPageToast(t('users.createSuccess', '{{name}} kullanıcısı oluşturuldu.', { name: createdDisplayName || t('users.title') }))
        }
      }

      // Oluşturunca form kapanıp listeye dönmesin — alanlar temizlenip form açık kalsın (card #2258).
      resetForm()
      invalidateUsers(queryClient)
      invalidateDepartments(queryClient)
      loadData({ silent: true })
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : t('common.error'))
    }
  }

  const startEditing = (user: User) => {
    // Yeni Kullanıcı formu açıksa kapat; başka satırın yarım düzenlemesi de değişir (#r457).
    if (showForm) {
      resetForm()
      updateSearchParams({ create: null, mode: null })
    }
    const uiRoleCode = resolveUiRoleCode(user, departments)
    setEditingUserId(user.userId)
    setEditForm({
      username: user.username ?? '',
      displayName: user.displayName ?? '',
      title: user.title ?? '',
      email: user.email ?? '',
      mobilePhone: user.mobilePhone ?? '',
      departmentId: user.departmentId,
      additionalDepartmentIds: getUserDepartmentIds(user).filter(id => id !== user.departmentId),
      roleCode: uiRoleCode,
      additionalRoleCodes: (user.additionalRoleCodes ?? []).filter(role =>
        getAllowedAdditionalRoleCodes(uiRoleCode).includes(role as typeof ADDITIONAL_ROLE_CODES[number])),
      isActive: user.isActive,
    })
  }

  const cancelEditing = () => {
    setEditingUserId(null)
  }

  const handleUpdateUser = async (userId: string, userSource: string) => {
    setError('')

    const isManual = userSource === 'Manual'
    if (isManual && !editForm.username.trim()) {
      setError(t('users.usernameRequired', 'Kullanıcı adı zorunludur.'))
      return
    }
    if (isManual && !editForm.displayName.trim()) {
      setError(t('users.displayNameRequired', 'Ad soyad zorunludur.'))
      return
    }

    const resolvedRoleCode = resolvePrimaryRoleCode(editForm.roleCode)
    if (editForm.roleCode === 'Manager' && editForm.departmentId) {
      const existingManager = getDepartmentManager(editForm.departmentId, userId)
      if (existingManager) {
        setError(t('users.managerConflict', { name: existingManager.displayName }))
        return
      }
    }

    try {
      await api.updateUser(userId, {
        departmentId: editForm.departmentId,
        additionalDepartmentIds: editForm.additionalDepartmentIds,
        roleCode: resolvedRoleCode,
        additionalRoleCodes: editForm.additionalRoleCodes.filter(role => role !== resolvedRoleCode),
        isActive: editForm.isActive,
        skipManagerQuota: editForm.roleCode === SORUMLU_ROLE_OPTION,
        ...(isManual ? {
          username: editForm.username.trim(),
          displayName: editForm.displayName.trim(),
          email: editForm.email.trim() || null,
          title: editForm.title.trim() || null,
          mobilePhone: editForm.mobilePhone.trim() || null,
        } : {}),
      })
      setEditingUserId(null)
      emitPageToast(t('users.updateSuccess', '{{name}} kullanıcısı güncellendi.', {
        name: editForm.displayName.trim() || t('users.title'),
      }))
      invalidateUsers(queryClient)
      invalidateDepartments(queryClient)
      loadData()
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : t('common.error'))
    }
  }

  const handleDeleteUser = (user: User) => {
    // Sil onayına geçerken açık düzenleme satırını bırakma (card #r457).
    setEditingUserId(null)
    if (showForm) {
      resetForm()
      updateSearchParams({ create: null, mode: null })
    }
    setConfirmDialog({
      message: t('users.deleteConfirm', { name: user.displayName }),
      variant: 'destructive',
      onConfirm: async () => {
        setError('')
        try {
          await api.deleteUser(user.userId)
          invalidateUsers(queryClient)
          loadData()
        } catch (deleteError) {
          setError(deleteError instanceof Error ? deleteError.message : t('common.error'))
        }
      },
    })
  }

  const ldapProfileFieldProps = createMode === 'ldap'
    ? { disabled: true, readOnly: true, className: 'field-input bg-slate-50 text-slate-800' as const }
    : { className: 'field-input' as const }

  const getDepartmentName = useCallback(
    (departmentId: string) => departments.find(department => department.departmentId === departmentId)?.name || t('common.none'),
    [departments, t],
  )

  const directoryOptions = useMemo(() => directoryResults.map(result => ({
    id: result.externalIdentityId,
    label: result.displayName,
    description: [result.username, result.email, result.department].filter(Boolean).join(' • '),
    helperText: result.alreadyLinked ? t('users.alreadyLinked') : undefined,
    badgeText: result.alreadyLinked ? t('users.alreadyLinkedBadge') : 'LDAP',
    disabled: result.alreadyLinked,
  })), [directoryResults, t])

  const localUserOptions = useMemo(() => {
    const query = localUserQuery.trim().toLocaleLowerCase('tr')
    return users
      .filter(user => user.userSource === 'Manual')
      .filter(user => {
        if (!query) return true
        const haystack = [
          user.username,
          user.displayName,
          user.email,
          user.title,
          user.phone,
          user.mobilePhone,
        ].filter(Boolean).join(' ').toLocaleLowerCase('tr')
        return haystack.includes(query)
      })
      .map(user => ({
        id: user.userId,
        label: user.displayName,
        description: [user.username, user.email, getDepartmentName(user.departmentId)].filter(Boolean).join(' • '),
        badgeText: getUserSourceLabel(t, 'Manual'),
      }))
  }, [getDepartmentName, localUserQuery, t, users])

  const ldapModeReady = createMode !== 'ldap' || (
    !!newUser.externalIdentityId
    && (newUser.additionalDepartmentIds.length > 0 || newUser.additionalRoleCodes.length > 0)
  )
  const ldapPrimaryDepartmentLabel = createMode === 'ldap'
    ? (getDepartmentName(newUser.departmentId) !== t('common.none')
      ? getDepartmentName(newUser.departmentId)
      : (selectedDirectoryUser?.department?.trim() ?? ''))
    : ''
  const manualSubmitReady = createMode !== 'manual'
    || selectedLocalUserId
    || (newUser.password && newUser.password === newUser.passwordConfirm)
  const tableUsers = serverPaged ? gridUsers : users
  const sortedUsers = useMemo(() => sortUsers(tableUsers), [tableUsers, sortUsers])
  const columnFilteredUsers = useMemo(() => {
    if (serverPaged) return tableUsers
    const trimmedSearch = userSearchText.trim()
    const searchNormalized = trimmedSearch.length >= MIN_USER_SEARCH_LENGTH
      ? trimmedSearch.toLocaleLowerCase('tr')
      : ''
    return sortedUsers.filter(user => {
      if (searchNormalized) {
        const haystack = [
          user.username,
          user.displayName,
        ].map(part => String(part ?? '')).join(' ').toLocaleLowerCase('tr')
        if (!haystack.includes(searchNormalized)) return false
      }
      return userMatchesFilters(user, (key, item) => {
        if (key === 'departmentId') {
          return departments.find(d => d.departmentId === item.departmentId)?.name ?? ''
        }
        if (key === 'roleCode') {
          return getRoleLabel(t, resolveUiRoleCode(item, departments))
        }
        if (key === 'isActive') {
          return userStatusLabel(t, item)
        }
        if (key === 'userSource') {
          return getUserSourceLabel(t, item.userSource)
        }
        if (key === 'mobilePhone') {
          return [item.mobilePhone, item.email].filter(Boolean).join(' ')
        }
        return String((item as unknown as Record<string, unknown>)[key] ?? '')
      })
    })
  }, [sortedUsers, userMatchesFilters, userSearchText, departments, t, serverPaged, tableUsers])
  const usersTotalCount = serverPaged ? (serverTotalCount ?? 0) : columnFilteredUsers.length
  const usersTotalPages = Math.max(1, Math.ceil(usersTotalCount / usersPageSize) || 1)
  const usersSafePage = Math.min(usersPage, usersTotalPages)
  const pagedUsers = useMemo(() => {
    if (serverPaged) return tableUsers
    const start = (usersSafePage - 1) * usersPageSize
    return columnFilteredUsers.slice(start, start + usersPageSize)
  }, [usersSafePage, usersPageSize, columnFilteredUsers, serverPaged, tableUsers])
  const handleUserFilter = (key: string, value: string) => {
    setUserFilter(key, value)
    setUsersPage(1)
  }

  useEffect(() => {
    setUsersPage(1)
  }, [userSearchText])
  const handleUsersSort = (key: string) => {
    toggleUsersSort(key)
    setUsersPage(1)
  }
  const handleUsersPageSizeChange = (size: number) => {
    setUsersPageSize(size)
    setUsersPage(1)
  }
  const summary = {
    total: users.length,
    active: users.filter(user => user.isActive).length,
    local: users.filter(user => user.userSource === 'Manual').length,
    ldap: users.filter(user => user.userSource === 'Ldap').length,
  }

  if (loading && users.length === 0) {
    return <div className="loading">{t('common.loading')}</div>
  }

  return (
    <div className="page-stack desktop-page-shell admin-surface-page">
      <header className="sticky-page-header">
        <div className="page-header-row">
          <div className="space-y-1">
            <h1 className="page-title">{t('users.title')}</h1>
            <p className="page-subtitle">{t('users.subtitle')}</p>
          </div>
          {canManageUsers ? (
            <div className="ml-auto flex shrink-0 items-center gap-3">
              <div className="admin-page-header-stats hidden items-center gap-3 lg:flex">
                <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-white">
                  <Users className="size-4 shrink-0 text-white/90" aria-hidden="true" />
                  <div>
                    <div className="text-[0.62rem] font-semibold uppercase tracking-[0.06em] text-white/75">{t('users.summary.total')}</div>
                    <div className="text-base font-extrabold leading-none tabular-nums">{summary.total}</div>
                  </div>
                </div>
                <div className="inline-actions rounded-xl border border-white/20 bg-white/10 px-3 py-1.5">
                  <StatusPill tone="success" className="!bg-white/15 !text-white !ring-white/20">{summary.active} {t('users.summary.active')}</StatusPill>
                  <StatusPill className="!bg-white/15 !text-white !ring-white/20">{summary.local} {getUserSourceLabel(t, 'Manual')}</StatusPill>
                  <StatusPill tone="info" className="!bg-white/15 !text-white !ring-white/20">{summary.ldap} LDAP</StatusPill>
                </div>
              </div>
              <Button
                type="button"
                variant={showForm ? 'destructive' : 'primary'}
                onClick={showForm ? closeCreateForm : openCreateForm}
              >
                <span className="inline-grid place-items-center">
                  <span className="invisible col-start-1 row-start-1 whitespace-nowrap" aria-hidden="true">{t('users.bannerNew', 'Yeni Kullanıcı/Detaylar')}</span>
                  <span className="col-start-1 row-start-1 whitespace-nowrap">{showForm ? t('common.cancel') : t('users.bannerNew', 'Yeni Kullanıcı/Detaylar')}</span>
                </span>
              </Button>
            </div>
          ) : null}
        </div>
      </header>

      {error ? <div className="error">{t('common.error')}: {error}</div> : null}

      {canManageUsers && showForm ? (
        <form className="form-card page-stack shrink-0" onSubmit={handleCreateUser} autoComplete="off">
          <div aria-hidden="true" className="sr-only">
            <input type="text" name="ccc-autofill-username" autoComplete="username" tabIndex={-1} />
            <input type="password" name="ccc-autofill-password" autoComplete="current-password" tabIndex={-1} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-950">{t('users.newFormTitle')}</h2>
            <p className="helper-copy">{t('users.newFormDescription')}</p>
            {!managementContext?.ldapEnabled ? (
              <p className="helper-copy">{t('users.ldapNotConfiguredHint', "Ldap ayarı yapıldıktan sonra LDAP'tan veri çekilebilir.")}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              <span>{t('users.createMode')}</span>
              <div className="segmented-control">
                {managementContext?.ldapEnabled ? (
                  <button
                    className={createMode === 'ldap' ? 'active create-mode-ldap-pulse' : ''}
                    onClick={() => switchCreateMode('ldap')}
                    type="button"
                  >
                    {t('users.ldapMode')}
                  </button>
                ) : null}
                {managementContext?.localUsersEnabled !== false ? (
                  <button className={createMode === 'manual' ? 'active' : ''} onClick={() => switchCreateMode('manual')} type="button">
                    {t('users.manualMode')}
                  </button>
                ) : null}
              </div>
            </label>
            <p className="helper-copy">{createMode === 'ldap' ? t('users.sourceLdapHint') : t('users.sourceManualHint')}</p>
            {createMode === 'ldap' ? (
              <p className="helper-copy text-red-600/90">{t('users.deleteAllLdapHint')}</p>
            ) : null}
          </div>

          {createMode === 'ldap' ? (
            <div className="section-card page-stack overflow-visible">
              <div className="flex flex-wrap items-end gap-x-3 gap-y-2">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="ldap-section-title text-lg font-extrabold text-slate-950">{t('users.directorySearch')}</h3>
                  <button
                    type="button"
                    className="text-sm font-bold text-[color:var(--color-primary)] underline-offset-2 hover:underline disabled:opacity-60"
                    disabled={directorySyncLoading}
                    onClick={() => void handleLiveLdapUserSync()}
                  >
                    {t('users.liveLdapSync')}
                  </button>
                  <button
                    type="button"
                    className="text-sm font-bold text-[color:var(--color-primary)] underline-offset-2 hover:underline disabled:opacity-60"
                    disabled={addAllLdapLoading || directorySyncLoading || deleteAllLdapLoading}
                    onClick={() => void handleAddAllLdapUsersClick()}
                  >
                    {addAllLdapLoading ? t('users.addAllLdapWorking') : t('users.addAllLdap')}
                  </button>
                  <button
                    type="button"
                    className="text-sm font-bold text-red-600 underline-offset-2 hover:underline disabled:opacity-60"
                    disabled={addAllLdapLoading || directorySyncLoading || deleteAllLdapLoading}
                    onClick={handleDeleteAllLdapUsersClick}
                  >
                    {deleteAllLdapLoading ? t('users.deleteAllLdapWorking') : t('users.deleteAllLdap')}
                  </button>
                </div>
                <div className="ldap-unmatched-dept-dropdown min-w-[12rem] max-w-[16rem]">
                    <SingleSelectDropdown
                      className="ldap-unmatched-dept-dropdown"
                      menuClassName="ldap-unmatched-dept-menu"
                      options={ldapUsersWithoutDepartment.map(item => ({
                        value: item.externalIdentityId,
                        label: item.displayName || item.username,
                      }))}
                      value={ldapUsersWithoutDepartmentValue}
                      onChange={value => {
                        setLdapUsersWithoutDepartmentValue(value)
                        const selected = ldapUsersWithoutDepartment.find(item => item.externalIdentityId === value) ?? null
                        if (selected) {
                          applyDirectoryUserSelection(selected)
                        }
                      }}
                      placeholder={t('users.ldapUsersWithoutDepartment')}
                      emptyText={t('users.ldapUsersWithoutDepartmentEmpty')}
                      searchable
                      searchPlaceholder={t('common.search', 'Ara...')}
                    />
                  </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="text-sm font-semibold text-slate-700">{t('users.dailyLdapSync')}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-700">{t('users.active', 'Aktif')}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !ldapDailySyncEnabled
                      setLdapDailySyncEnabled(next)
                      void handleSaveLdapDailySync(next, ldapDailySyncTime)
                    }}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${ldapDailySyncEnabled ? 'bg-emerald-500' : 'bg-slate-200'}`}
                    role="switch"
                    aria-checked={ldapDailySyncEnabled}
                    aria-label={t('users.active', 'Aktif')}
                    disabled={ldapDailySyncSaving}
                  >
                    <span className={`pointer-events-none inline-block size-5 rounded-full bg-white shadow transition-transform ${ldapDailySyncEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
                <label className="grid gap-1 text-sm font-semibold text-slate-700">
                  <span className="sr-only">{t('users.dailyLdapSyncTime')}</span>
                  <input
                    type="time"
                    className="field-input w-[7.5rem]"
                    value={ldapDailySyncTime}
                    onChange={event => {
                      const next = event.target.value
                      setLdapDailySyncTime(next)
                      void handleSaveLdapDailySync(ldapDailySyncEnabled, next)
                    }}
                    aria-label={t('users.dailyLdapSyncTime')}
                  />
                </label>
              </div>
              <p className="helper-copy">{t('users.directorySearchDescription')}</p>
              <p className="helper-copy">{t('users.directoryLinkHint')}</p>
              {directorySyncMessage ? <p className="helper-copy">{directorySyncMessage}</p> : null}
              <AutocompleteField
                ariaLabel={t('users.directorySearchAria')}
                emptyMessage={t('users.directorySearchEmpty')}
                loadingMessage={t('users.directorySearchLoading')}
                options={directoryOptions}
                placeholder={t('users.directorySearchPlaceholder')}
                value={directoryQuery}
                isLoading={directorySearchLoading}
                onOptionSelect={option => {
                  const selected = directoryResults.find(result => result.externalIdentityId === option.id) ?? null
                  applyDirectoryUserSelection(selected)
                }}
                onValueChange={value => {
                  setDirectoryQuery(value)
                  if (value.trim().length < 3) {
                    setDirectoryResults([])
                  }
                  if (!value.trim()) {
                    applyDirectoryUserSelection(null)
                  }
                }}
              />
              {selectedDirectoryUser ? (
                <div className="section-card">
                  <div className="font-semibold text-slate-950">{selectedDirectoryUser.displayName}</div>
                  <div className="mt-1 text-sm text-slate-500">
                    {selectedDirectoryUser.username}{selectedDirectoryUser.email ? ` • ${selectedDirectoryUser.email}` : ''}
                  </div>
                  {selectedDirectoryUser.department ? (
                    <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-[color:var(--color-primary)]/10 px-2.5 py-1 text-xs font-semibold text-[color:var(--color-primary)]">
                      🏢 {selectedDirectoryUser.department}
                      {departments.some(d => d.name.toLocaleLowerCase('tr') === selectedDirectoryUser.department!.toLocaleLowerCase('tr'))
                        ? ' ✓'
                        : ` (${t('users.departmentWillBeCreated')})`}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {createMode === 'manual' ? (
            <div className="section-card page-stack overflow-visible">
              <h3 className="ldap-section-title text-lg font-extrabold text-slate-950">{t('users.localUserSearch', 'Yerel Kullanıcı Bul')}</h3>
              <p className="helper-copy">{t('users.localUserSearchDescription', 'Mevcut yerel kullanıcıları arayıp seçerek bilgilerini güncelleyin.')}</p>
              <AutocompleteField
                ariaLabel={t('users.localUserSearchAria', 'Yerel kullanıcı ara')}
                emptyMessage={t('users.localUserSearchEmpty', 'Eşleşen yerel kullanıcı bulunamadı')}
                loadingMessage={t('users.localUserSearchLoading', 'Kullanıcılar aranıyor...')}
                options={localUserOptions}
                placeholder={t('users.localUserSearchPlaceholder', 'Ad, kullanıcı adı veya e-posta ile arayın...')}
                value={localUserQuery}
                onOptionSelect={option => {
                  const selected = users.find(user => user.userId === option.id && user.userSource === 'Manual') ?? null
                  applyLocalUserSelection(selected)
                }}
                onValueChange={value => {
                  setLocalUserQuery(value)
                  if (!value.trim()) {
                    applyLocalUserSelection(null)
                  }
                }}
              />
              {selectedLocalUserId ? (
                <div className="section-card">
                  <div className="font-semibold text-slate-950">{newUser.displayName}</div>
                  <div className="mt-1 text-sm text-slate-500">
                    {[newUser.username, newUser.email, getDepartmentName(newUser.departmentId)].filter(item => item && item !== t('common.none')).join(' • ')}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Kullanıcı Adı / Ad Soyad / Dahili / Cep / Ünvan / E-posta (card #1771/#2902). */}
          <div className="grid gap-4 lg:grid-cols-6">
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              <span>{t('users.username')}</span>
              <input
                aria-label={t('users.username')}
                {...ldapProfileFieldProps}
                autoComplete="off"
                name="ccc-local-username"
                placeholder={t('users.usernamePlaceholder')}
                type="text"
                value={newUser.username}
                onChange={event => setNewUser(current => ({ ...current, username: event.target.value }))}
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              <span>{t('users.displayName')}</span>
              <input
                aria-label={t('users.displayName')}
                {...ldapProfileFieldProps}
                placeholder={t('users.displayNamePlaceholder')}
                type="text"
                value={newUser.displayName}
                onChange={event => setNewUser(current => ({ ...current, displayName: event.target.value }))}
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              <span>{t('users.internalPhone')}</span>
              <input
                aria-label={t('users.internalPhone')}
                {...ldapProfileFieldProps}
                placeholder={t('users.internalPhonePlaceholder')}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={newUser.phone}
                onChange={event => setNewUser(current => ({
                  ...current,
                  // Dahili No: yalnız rakam (card #r449).
                  phone: event.target.value.replace(/\D/g, ''),
                }))}
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              <span>{t('users.mobilePhone')}</span>
              <input
                aria-label={t('users.mobilePhone')}
                {...ldapProfileFieldProps}
                placeholder={t('users.mobilePhonePlaceholder')}
                type="text"
                inputMode="numeric"
                pattern="[0-9 ]*"
                maxLength={13}
                value={newUser.mobilePhone.replace(/\D/g, '').startsWith('5')
                  ? formatTrNationalGrouped(newUser.mobilePhone)
                  : newUser.mobilePhone}
                onChange={event => setNewUser(current => ({
                  ...current,
                  mobilePhone: sanitizeMobilePhoneInput(event.target.value, current.mobilePhone),
                }))}
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              <span>{t('users.jobTitle')}</span>
              <input
                aria-label={t('users.jobTitle')}
                {...ldapProfileFieldProps}
                placeholder={t('users.jobTitlePlaceholder')}
                type="text"
                value={newUser.title}
                onChange={event => setNewUser(current => ({
                  ...current,
                  // Ünvan: rakam yok (card #r449).
                  title: event.target.value.replace(/\d/g, ''),
                }))}
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              <span>{t('users.email')}</span>
              <input
                aria-label={t('users.email')}
                {...ldapProfileFieldProps}
                autoComplete="off"
                name="ccc-local-email"
                placeholder={t('users.emailPlaceholder')}
                type={createMode === 'ldap' ? 'text' : 'email'}
                value={newUser.email}
                onChange={event => setNewUser(current => ({ ...current, email: event.target.value }))}
              />
            </label>
          </div>

          {createMode === 'manual' ? (
            <div className="grid gap-4 lg:grid-cols-4 lg:items-start">
              <div className="grid gap-2 text-sm font-semibold text-slate-700">
                <span>{t('users.department')}</span>
                <SingleSelectDropdown
                  options={uniqueDepartmentsByName(departments, [newUser.departmentId])
                    .map(department => ({
                      value: department.departmentId,
                      label: department.name,
                    }))
                    .sort((a, b) => localeCompareTr(a.label, b.label))}
                  value={newUser.departmentId}
                  onChange={departmentId => setNewUser(current => ({
                    ...current,
                    departmentId,
                    additionalDepartmentIds: current.additionalDepartmentIds.filter(id => id !== departmentId),
                  }))}
                  placeholder={t('tasks.selectDepartment')}
                  emptyText={t('users.additionalDepartmentsEmpty', 'Seçilebilir birim bulunmuyor.')}
                  searchable
                  searchPlaceholder={t('common.search', 'Ara...')}
                  menuClassName="users-roles-compact-menu users-dept-compact-menu"
                  menuWidth={200}
                />
              </div>

              <div className="users-role-field grid gap-2 font-semibold text-slate-700">
                <span className="text-sm">{t('users.role')}</span>
                <SingleSelectDropdown
                  className="users-role-dropdown"
                  triggerClassName="text-xs"
                  menuClassName="users-roles-compact-menu"
                  menuWidth={200}
                  options={primaryRoleFormOptions(t)}
                  value={newUser.roleCode}
                  onChange={roleCode => setNewUser(current => ({
                    ...current,
                    roleCode,
                    additionalRoleCodes: current.additionalRoleCodes.filter(role =>
                      getAllowedAdditionalRoleCodes(roleCode).includes(role as typeof ADDITIONAL_ROLE_CODES[number])),
                  }))}
                  placeholder={t('users.role')}
                  searchable
                  searchPlaceholder={t('common.search', 'Ara...')}
                />
              </div>

              <label className="grid gap-2 text-sm font-semibold text-slate-700">
                <span>
                  {t('users.password')}{' '}
                  <span className="text-xs font-normal text-slate-400">{t('users.passwordHint')}</span>
                </span>
                <div className="relative">
                  <input
                    aria-label={t('users.password')}
                    autoComplete="new-password"
                    className="field-input pr-10"
                    name="ccc-local-password"
                    placeholder={t('users.passwordPlaceholder')}
                    type={showNewPassword ? 'text' : 'password'}
                    value={newUser.password}
                    onChange={event => setNewUser(current => ({ ...current, password: event.target.value }))}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    onClick={() => setShowNewPassword(value => !value)}
                    aria-label={showNewPassword ? t('login.hidePassword', 'Hide password') : t('login.showPassword', 'Show password')}
                    tabIndex={-1}
                  >
                    {showNewPassword ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
                  </button>
                </div>
              </label>

              <label className="grid gap-2 text-sm font-semibold text-slate-700">
                <span>{t('users.passwordConfirm')}</span>
                <div className="relative">
                  <input
                    aria-label={t('users.passwordConfirm')}
                    autoComplete="new-password"
                    className="field-input pr-10"
                    name="ccc-local-password-confirm"
                    placeholder={t('users.passwordConfirmPlaceholder')}
                    type={showNewPasswordConfirm ? 'text' : 'password'}
                    value={newUser.passwordConfirm}
                    onChange={event => setNewUser(current => ({ ...current, passwordConfirm: event.target.value }))}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    onClick={() => setShowNewPasswordConfirm(value => !value)}
                    aria-label={showNewPasswordConfirm ? t('login.hidePassword', 'Hide password') : t('login.showPassword', 'Show password')}
                    tabIndex={-1}
                  >
                    {showNewPasswordConfirm ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
                  </button>
                </div>
                {newUser.passwordConfirm.length > 0 && newUser.password !== newUser.passwordConfirm ? (
                  <span className="text-xs font-semibold text-[color:var(--color-destructive)]">
                    {t('users.passwordMismatch')}
                  </span>
                ) : null}
              </label>
            </div>
          ) : null}

          {/* Birim / Ek birimler / Rol / Ek roller / Aktif / Oluştur TEK satırda.
              Yerel modda Birim+Rol üst satırda Parola ile hizalı (#3395). */}
          <div className={`grid gap-4 lg:items-start ${createMode === 'manual'
            ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,0.55fr)_auto_minmax(13rem,auto)]'
            : 'lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,0.55fr)_minmax(0,0.5fr)_auto_minmax(13rem,auto)]'}`}>
              {createMode !== 'manual' ? (
              <div className="grid gap-2 text-sm font-semibold text-slate-700">
                <span>{t('users.department')}</span>
                <input
                  aria-label={t('users.department')}
                  className="field-input"
                  disabled
                  readOnly
                  type="text"
                  value={ldapPrimaryDepartmentLabel}
                />
              </div>
              ) : null}

              <div className="users-additional-departments-field grid gap-2 text-sm font-semibold text-slate-700">
                <span>{t('users.additionalDepartments', 'Ek görev yaptığı birimler')}</span>
                <MultiSelectDropdown
                  options={uniqueDepartmentsByName(departments, newUser.additionalDepartmentIds)
                    .filter(department => department.departmentId !== newUser.departmentId)
                    .map(department => ({ value: department.departmentId, label: department.name }))
                    .sort((a, b) => localeCompareTr(a.label, b.label))}
                  value={newUser.additionalDepartmentIds}
                  onChange={additionalDepartmentIds => setNewUser(current => ({ ...current, additionalDepartmentIds }))}
                  placeholder={t('users.additionalDepartmentsPlaceholder', 'Ek birim seçiniz...')}
                  emptyText={t('users.additionalDepartmentsEmpty', 'Seçilebilir ek birim bulunmuyor.')}
                  searchable
                  searchPlaceholder={t('common.search', 'Ara...')}
                  menuClassName="users-dept-compact-menu users-roles-compact-menu"
                />
                <span className="helper-copy">{t('users.additionalDepartmentsHelp', 'Kullanıcı ek olarak birden fazla birimde çalışabilir.')}</span>
              </div>

              {createMode !== 'manual' ? (
              <div className="users-role-field grid gap-2 font-semibold text-slate-700">
                <span className="text-sm">{t('users.role')}</span>
                <input
                  aria-label={t('users.role')}
                  className="field-input text-xs"
                  disabled
                  readOnly
                  type="text"
                  value={getRoleLabel(t, newUser.roleCode)}
                />
              </div>
              ) : null}

              <div className="users-additional-roles-field grid gap-2 font-semibold text-slate-700">
                <span>{t('users.additionalRoles', 'Ek roller')}</span>
                <MultiSelectDropdown
                  className="users-additional-roles-dropdown"
                  triggerClassName="text-xs"
                  menuClassName="users-roles-compact-menu"
                  menuWidth={220}
                  options={additionalRoleFormOptions(t, newUser.roleCode)}
                  value={newUser.additionalRoleCodes}
                  onChange={additionalRoleCodes => setNewUser(current => ({ ...current, additionalRoleCodes }))}
                  placeholder={t('users.additionalRolesPlaceholder', 'Ek rol seçin')}
                  emptyText={t('users.additionalRolesEmpty', 'Seçilebilir ek rol bulunmuyor.')}
                  searchable
                  searchPlaceholder={t('common.search', 'Ara...')}
                />
                <span className="helper-copy">{t('users.additionalRolesHelp', 'Kullanıcıya ek olarak birden fazla rol verilebilir.')}</span>
              </div>

              <div className="grid gap-2">
                <span aria-hidden="true" className="hidden text-sm font-semibold lg:block">&nbsp;</span>
                <label className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
                  <input
                    className="field-checkbox"
                    checked={newUser.isActive}
                    disabled={createMode === 'ldap'}
                    type="checkbox"
                    onChange={event => setNewUser(current => ({ ...current, isActive: event.target.checked }))}
                  />
                  {t('users.active')}
                </label>
              </div>

              <div className="grid gap-2">
                <span aria-hidden="true" className="hidden text-sm font-semibold lg:block">&nbsp;</span>
                <div className="inline-actions flex flex-col gap-2">
                  <Button
                    className="users-create-submit w-full min-w-[13rem] px-8 text-base"
                    disabled={!ldapModeReady || !manualSubmitReady}
                    type="submit"
                  >
                    {selectedLocalUserId && createMode === 'manual' ? t('common.save') : t('common.create')}
                  </Button>
                  {createMode === 'ldap' && selectedDirectoryUser ? (
                    <Button
                      className="w-full min-w-[13rem] px-8 text-base"
                      type="button"
                      variant="destructive"
                      onClick={() => resetForm()}
                    >
                      {t('common.cancelAction', 'İptal Et')}
                    </Button>
                  ) : null}
                </div>
              </div>
          </div>

          {newUser.roleCode === 'Manager' && newUser.departmentId && getDepartmentManager(newUser.departmentId) ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
              ⚠ {t('users.managerConflict', { name: getDepartmentManager(newUser.departmentId)!.displayName })}
            </div>
          ) : null}
        </form>
      ) : null}

      <section className="section-card desktop-page-fill">
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2.5 sm:px-5">
          <ClearPieFilterLink hasColumnFilters={hasActiveUserColumnFilters} onClearColumnFilters={clearUserFilters} />
          <div className="relative w-[25%] min-w-[10rem] max-w-[20rem] shrink-0">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={userSearchText}
              onChange={event => setUserSearchText(event.target.value)}
              placeholder={t('users.search', 'İsim veya kullanıcı adı ara…')}
              className="citizen-directory-search-input field-input w-full pl-8 text-sm"
            />
          </div>
          {(userSearchText || Object.values(userFilters).some(Boolean)) ? (
            <Button type="button" size="sm" variant="secondary" onClick={() => { setUserSearchText(''); clearUserFilters() }}>
              {t('common.reset', 'Temizle')}
            </Button>
          ) : null}
        </div>
        <div className="table-wrap desktop-panel-scroll">
          <table className="data-table data-table--zebra users-table">
            <thead>
              <tr>
                <th className="w-12 text-center">{t('common.rowNo', 'Sıra')}</th>
                <FilterableTh filterKey="username" filterValue={userFilters['username'] ?? ''} onFilter={handleUserFilter} sortKey="username" currentSortKey={usersSortKey} sortDir={usersSortDir} onSort={handleUsersSort}>{t('users.username')}</FilterableTh>
                <FilterableTh filterKey="displayName" filterValue={userFilters['displayName'] ?? ''} onFilter={handleUserFilter} sortKey="displayName" currentSortKey={usersSortKey} sortDir={usersSortDir} onSort={handleUsersSort}>{t('users.displayName')}</FilterableTh>
                <FilterableTh filterKey="title" filterValue={userFilters['title'] ?? ''} onFilter={handleUserFilter} sortKey="title" currentSortKey={usersSortKey} sortDir={usersSortDir} onSort={handleUsersSort}>{t('users.jobTitle')}</FilterableTh>
                <FilterableTh filterKey="mobilePhone" filterValue={userFilters['mobilePhone'] ?? ''} onFilter={handleUserFilter} sortKey="mobilePhone" currentSortKey={usersSortKey} sortDir={usersSortDir} onSort={handleUsersSort}>
                  <span className="flex flex-col leading-tight">
                    <span>{t('users.mobilePhone')}</span>
                    <span className="font-medium text-white">{t('users.emailGrid', 'e-Posta')}</span>
                  </span>
                </FilterableTh>
                <FilterableTh filterKey="departmentId" filterValue={userFilters['departmentId'] ?? ''} onFilter={handleUserFilter}>{t('users.department')}</FilterableTh>
                <FilterableTh filterKey="roleCode" filterValue={userFilters['roleCode'] ?? ''} onFilter={handleUserFilter} sortKey="roleCode" currentSortKey={usersSortKey} sortDir={usersSortDir} onSort={handleUsersSort}>{t('users.role')}</FilterableTh>
                <FilterableTh filterKey="userSource" filterValue={userFilters['userSource'] ?? ''} onFilter={handleUserFilter} sortKey="userSource" currentSortKey={usersSortKey} sortDir={usersSortDir} onSort={handleUsersSort}>{t('users.source')}</FilterableTh>
                <FilterableTh filterKey="isActive" filterValue={userFilters['isActive'] ?? ''} onFilter={handleUserFilter} sortKey="isActive" currentSortKey={usersSortKey} sortDir={usersSortDir} onSort={handleUsersSort}>{t('users.status')}</FilterableTh>
                {canManageUsers ? <th className="actions-column">{t('common.actions')}</th> : null}
              </tr>
            </thead>
            <tbody>
              {pagedUsers.map((user, index) => (
                editingUserId === user.userId ? (
                  <tr key={user.userId} className="users-editing-row bg-slate-50">
                    <td className="text-center text-xs font-bold text-slate-400 tabular-nums">{(usersSafePage - 1) * usersPageSize + index + 1}</td>
                    <td>
                      {user.userSource === 'Manual' ? (
                        <input
                          className="field-input min-w-[9rem] text-sm"
                          value={editForm.username}
                          onChange={e => setEditForm(c => ({ ...c, username: e.target.value }))}
                          aria-label={t('users.username')}
                        />
                      ) : (
                        <span>{user.username || t('common.none')}</span>
                      )}
                    </td>
                    <td>
                      {user.userSource === 'Manual' ? (
                        <input
                          className="field-input min-w-[10rem] text-sm font-semibold"
                          value={editForm.displayName}
                          onChange={e => setEditForm(c => ({ ...c, displayName: e.target.value }))}
                          aria-label={t('users.displayName')}
                        />
                      ) : (
                        <span className="font-semibold">{user.displayName}</span>
                      )}
                    </td>
                    <td className="max-w-[10rem]">
                      {user.userSource === 'Manual' ? (
                        <input
                          className="field-input w-full text-sm"
                          placeholder={t('users.jobTitleRowPlaceholder', 'Ünvan giriniz...')}
                          value={editForm.title}
                          onChange={e => setEditForm(c => ({ ...c, title: e.target.value }))}
                          aria-label={t('users.jobTitle')}
                        />
                      ) : (
                        <span className="block truncate text-slate-500 text-sm" title={user.title ?? undefined}>{user.title || '-'}</span>
                      )}
                    </td>
                    <td>
                      {user.userSource === 'Manual' ? (
                        <div className="grid min-w-[12rem] gap-1.5">
                          <input
                            className="field-input text-sm"
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9 ]*"
                            maxLength={13}
                            placeholder={t('users.mobilePhonePlaceholder')}
                            value={formatTrNationalGrouped(editForm.mobilePhone)}
                            onChange={e => setEditForm(c => ({
                              ...c,
                              mobilePhone: sanitizeMobilePhoneInput(e.target.value, c.mobilePhone),
                            }))}
                            aria-label={t('users.mobilePhone')}
                          />
                          <input
                            className="field-input text-sm"
                            type="email"
                            placeholder={t('users.emailPlaceholder')}
                            value={editForm.email}
                            onChange={e => setEditForm(c => ({ ...c, email: e.target.value }))}
                            aria-label={t('users.emailGrid', 'e-Posta')}
                          />
                        </div>
                      ) : (
                        <div className="grid gap-0.5">
                          <span>{formatUserMobileGridDisplay(user.mobilePhone) || t('common.none')}</span>
                          <span className="text-xs text-slate-500">{user.email?.trim() || t('common.none')}</span>
                        </div>
                      )}
                    </td>
                    <td className="users-edit-dept-cell w-[7.5rem] max-w-[7.5rem]">
                      <div className="grid w-full min-w-0 gap-1.5">
                        {user.userSource === 'Ldap' ? (
                          <span
                            className="field-select flex min-h-9 w-full items-center truncate bg-slate-100 px-2 text-sm text-slate-700"
                            title={getDepartmentName(editForm.departmentId)}
                          >
                            {getDepartmentName(editForm.departmentId)}
                          </span>
                        ) : (
                          <SingleSelectDropdown
                            options={uniqueDepartmentsByName(departments, [editForm.departmentId])
                              .map(department => ({
                                value: department.departmentId,
                                label: department.name,
                              }))
                              .sort((a, b) => localeCompareTr(a.label, b.label))}
                            value={editForm.departmentId}
                            onChange={departmentId => setEditForm(c => ({
                              ...c,
                              departmentId,
                              additionalDepartmentIds: c.additionalDepartmentIds.filter(id => id !== departmentId),
                            }))}
                            placeholder={t('tasks.selectDepartment')}
                            emptyText={t('users.additionalDepartmentsEmpty', 'Seçilebilir birim bulunmuyor.')}
                            searchable
                            searchPlaceholder={t('common.search', 'Ara...')}
                            className="w-full min-w-0 max-w-full"
                            triggerClassName="text-sm !min-h-9 !px-2 !bg-slate-100"
                            menuWidth={264}
                            menuScrollClassName="users-edit-dropdown-menu-scroll"
                          />
                        )}
                        <MultiSelectDropdown
                          options={uniqueDepartmentsByName(departments, editForm.additionalDepartmentIds)
                            .filter(department => department.departmentId !== editForm.departmentId)
                            .map(department => ({ value: department.departmentId, label: department.name }))
                            .sort((a, b) => localeCompareTr(a.label, b.label))}
                          value={editForm.additionalDepartmentIds}
                          onChange={additionalDepartmentIds => setEditForm(c => ({ ...c, additionalDepartmentIds }))}
                          placeholder={t('users.additionalDepartmentsShort', 'Ek birimler')}
                          emptyText={t('users.additionalDepartmentsEmpty', 'Seçilebilir ek birim bulunmuyor.')}
                          className="w-full min-w-0 max-w-full users-edit-additional-dept-trigger"
                          triggerClassName="text-xs !min-h-9 !py-0.5 !px-2 !bg-white"
                          menuClassName="users-edit-dropdown-menu-scroll !max-h-96"
                          menuWidth={264}
                          searchable
                          searchPlaceholder={t('common.search', 'Ara...')}
                        />
                      </div>
                    </td>
                    <td className="w-[9rem] max-w-[9rem]">
                      <div className="grid w-full gap-1.5">
                        <SingleSelectDropdown
                          options={primaryRoleFormOptions(t)}
                          value={editForm.roleCode}
                          onChange={roleCode => setEditForm(c => ({
                            ...c,
                            roleCode,
                            additionalRoleCodes: c.additionalRoleCodes.filter(role =>
                              getAllowedAdditionalRoleCodes(roleCode).includes(role as typeof ADDITIONAL_ROLE_CODES[number])),
                          }))}
                          placeholder={t('users.role')}
                          searchable
                          searchPlaceholder={t('common.search', 'Ara...')}
                          className="w-full"
                          triggerClassName="text-xs"
                          // Panel: Rol → LDAP (Kaynak) sonu (~9+5rem, card #r459).
                          menuWidth={224}
                          menuScrollClassName="users-edit-dropdown-menu-scroll"
                        />
                        <MultiSelectDropdown
                          options={additionalRoleFormOptions(t, editForm.roleCode)}
                          value={editForm.additionalRoleCodes}
                          onChange={additionalRoleCodes => setEditForm(c => ({ ...c, additionalRoleCodes }))}
                          placeholder={t('users.additionalRolesShort', 'Ek roller')}
                          emptyText={t('users.additionalRolesEmpty', 'Seçilebilir ek rol bulunmuyor.')}
                          className="w-full users-edit-additional-roles-trigger"
                          triggerClassName="text-xs !min-h-9 !py-0.5"
                          menuClassName="users-edit-dropdown-menu-scroll !max-h-88"
                          menuWidth={224}
                        />
                      </div>
                    </td>
                    <td><StatusPill tone="info">{getUserSourceLabel(t, user.userSource)}</StatusPill></td>
                    <td className="text-center">
                      <div className="grid justify-items-center gap-0.5">
                        <label className="inline-flex items-center gap-2 text-sm">
                          <input className="field-checkbox" checked={editForm.isActive} type="checkbox" onChange={e => setEditForm(c => ({ ...c, isActive: e.target.checked }))} />
                          {editForm.isActive ? t('users.active') : t('users.inactive')}
                        </label>
                        <span className="block w-full text-center text-xs text-slate-500">
                          <UserStatusSubtitle user={user} locale={locale} t={t} />
                        </span>
                      </div>
                    </td>
                    <td className="actions-column">
                      <div className="row-actions users-edit-row-actions">
                        <Button size="sm" variant="primary" className="users-edit-row-actions-btn" type="button" onClick={() => handleUpdateUser(user.userId, user.userSource)}>{t('common.save')}</Button>
                        <Button size="sm" variant="secondary" className="users-edit-row-actions-btn" type="button" onClick={cancelEditing}>{t('common.cancel')}</Button>
                        {editForm.roleCode === 'Manager' && editForm.departmentId && getDepartmentManager(editForm.departmentId, user.userId) ? (
                          <span className="text-xs font-medium text-amber-700" title={t('users.managerConflict', { name: getDepartmentManager(editForm.departmentId, user.userId)!.displayName })}>
                            ⚠ {getDepartmentManager(editForm.departmentId, user.userId)!.displayName}
                          </span>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={user.userId}>
                    <td className="text-center text-xs font-bold text-slate-400 tabular-nums">{(usersSafePage - 1) * usersPageSize + index + 1}</td>
                    <td>{user.username || t('common.none')}</td>
                    <td className="font-semibold">{user.displayName}</td>
                    <td className="max-w-[10rem]"><span className="block truncate text-slate-500 text-sm" title={user.title ?? undefined}>{user.title || '-'}</span></td>
                    <td>
                      <div className="grid gap-0.5">
                        <span>{formatUserMobileGridDisplay(user.mobilePhone) || t('common.none')}</span>
                        <span className="text-xs text-slate-500">{user.email?.trim() || t('common.none')}</span>
                      </div>
                    </td>
                    <td>
                      <div className="grid gap-1">
                        <span>{getDepartmentName(user.departmentId)}</span>
                        {getUserDepartmentIds(user).filter(id => id !== user.departmentId).length > 0 ? (
                          <span className="text-xs font-semibold text-slate-500">
                            + {getUserDepartmentIds(user).filter(id => id !== user.departmentId).map(getDepartmentName).join(', ')}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td>
                      <div className="grid gap-1">
                        <StatusPill tone={user.roleCode === 'SystemAdmin' ? 'danger' : user.roleCode === 'Manager' ? 'warning' : 'info'}>{getRoleLabel(t, resolveUiRoleCode(user, departments))}</StatusPill>
                        {(user.additionalRoleCodes ?? []).map(roleCode => (
                          <StatusPill key={roleCode} tone="neutral">{getRoleLabel(t, roleCode)}</StatusPill>
                        ))}
                      </div>
                    </td>
                    <td><StatusPill tone="info">{getUserSourceLabel(t, user.userSource)}</StatusPill></td>
                    <td className="text-center">
                      <div className="grid justify-items-center gap-0.5">
                        <StatusPill tone={user.isLocked || !user.isActive ? 'danger' : 'success'}>
                          {userStatusLabel(t, user)}
                        </StatusPill>
                        <span className="block w-full text-center text-xs text-slate-500">
                          <UserStatusSubtitle user={user} locale={locale} t={t} />
                        </span>
                      </div>
                    </td>
                    {canManageUsers ? (
                      <td className="actions-column">
                        <div className="row-actions">
                          <button className="icon-action icon-action--labeled" title={t('common.edit')} aria-label={t('common.edit')} type="button" onClick={() => startEditing(user)}>
                            <PenLine className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>{t('common.edit')}</span>
                          </button>
                          {user.userId !== currentUser?.userId ? (
                            <button className="icon-action icon-action--labeled danger" title={t('common.delete')} aria-label={t('common.delete')} type="button" onClick={() => handleDeleteUser(user)}>
                              <Trash2 className="size-3.5" />
                              <span>{t('common.delete')}</span>
                            </button>
                          ) : null}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                )
              ))}
              {pagedUsers.length === 0 ? (
                <TableEmptyStateRows
                  columnCount={canManageUsers ? 10 : 9}
                  message={t('users.empty')}
                />
              ) : null}
            </tbody>
          </table>
        </div>
        <TablePagination
          totalCount={usersTotalCount}
          pageSize={usersPageSize}
          currentPage={usersSafePage}
          onPageSizeChange={handleUsersPageSizeChange}
          onPageChange={setUsersPage}
        />
      </section>
      <ConfirmDialog state={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </div>
  )
}
