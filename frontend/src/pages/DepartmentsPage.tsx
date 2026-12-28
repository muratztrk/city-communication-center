import { Building2, Layers3, PenLine, Search, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ClearPieFilterLink } from '../components/ui/ClearPieFilterLink'
import { FilterableTh } from '../components/ui/FilterableTh'
import { useColumnFilters } from '../hooks/useColumnFilters'
import { useSortable } from '../hooks/useSortable'
import { api } from '../api/client'
import { invalidateDepartments, invalidateUsers } from '../api/cacheInvalidation'
import { queryKeys } from '../api/queryKeys'
import { AutocompleteField } from '../components/forms/AutocompleteField'
import { Button } from '../components/ui/button'
import { ConfirmDialog } from '../components/ui/confirm-dialog'
import type { ConfirmDialogState } from '../components/ui/confirm-dialog'
import { EmptyCell } from '../components/ui/EmptyCell'
import { MultiSelectDropdown } from '../components/ui/multi-select-dropdown'
import { SingleSelectDropdown } from '../components/ui/single-select-dropdown'
import { StatusPill } from '../components/ui/status-pill'
import { TableEmptyStateRows } from '../components/ui/table-empty-state-rows'
import { TablePagination } from '../components/ui/table-pagination'
import { emitPageToast } from '../components/ui/pageToast'
import { useAuth } from '../context/AuthContext'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useServerPagedGrid } from '../hooks/useServerPagedGrid'
import type { Department, DirectoryUserLookup, User } from '../types/platform'
import { userWorksInDepartment } from '../utils/userDepartments'
import { getDepartmentTypeLabel } from '../utils/localization'

type CreateMode = 'manual' | 'ldap'

const MIN_DEPARTMENT_SEARCH_LENGTH = 3

export function DepartmentsPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [createMode, setCreateMode] = useState<CreateMode>('ldap')
  const [newName, setNewName] = useState('')
  const [directoryQuery, setDirectoryQuery] = useState('')
  const [directoryResults, setDirectoryResults] = useState<DirectoryUserLookup[]>([])
  const [selectedLdapDepartment, setSelectedLdapDepartment] = useState<string | null>(null)

  const [editId, setEditId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editType, setEditType] = useState('')
  const [editTypeOriginal, setEditTypeOriginal] = useState('')
  const [editManagerUserId, setEditManagerUserId] = useState('')
  const [editResponsibleUserIds, setEditResponsibleUserIds] = useState<string[]>([])
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [managerAssignId, setManagerAssignId] = useState<string | null>(null)
  const [managerAssignSavingId, setManagerAssignSavingId] = useState<string | null>(null)
  const [pullAllLdapLoading, setPullAllLdapLoading] = useState(false)
  // Anlık LDAP çalışma göstergesi yalnız istek 250ms'yi aşarsa görünür: hızlı yanıtta
  // gösterge açılıp kapanmaz (önceki round'un buton metni flicker'ı — card #1862).
  const [pullAllLdapSlow, setPullAllLdapSlow] = useState(false)
  const [addAllLdapLoading, setAddAllLdapLoading] = useState(false)
  const [deleteAllLdapLoading, setDeleteAllLdapLoading] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null)
  const [deptPageSize, setDeptPageSize] = useState(10)
  const [deptPage, setDeptPage] = useState(1)
  const [deptSearchText, setDeptSearchText] = useState('')
  const { trustedNetwork, serverPaged, serverTotalCount, loadGrid } = useServerPagedGrid()
  const { sortKey: deptSortKey, sortDir: deptSortDir, toggleSort: toggleDeptSort, sortItems: sortDepts } = useSortable()
  const { filters: deptFilters, setFilter: setDeptFilter, clearFilters: clearDeptFilters, matchesFilters: deptMatchesFilters, hasActiveFilters: hasActiveDeptColumnFilters } = useColumnFilters()

  const departmentsQuery = useQuery({
    queryKey: [...queryKeys.departments.list(), trustedNetwork, deptPage, deptPageSize, deptSearchText, deptFilters, deptSortKey, deptSortDir],
    enabled: trustedNetwork !== null,
    queryFn: () => loadGrid(
      () => api.getDepartments(),
      grid => api.getDepartmentsGrid(grid),
      { page: deptPage, pageSize: deptPageSize, search: deptSearchText, filters: deptFilters, sortKey: deptSortKey, sortDir: deptSortDir },
    ),
  })
  const usersQuery = useQuery({
    queryKey: queryKeys.users.list(),
    queryFn: () => api.getUsers().catch(() => [] as User[]),
  })
  const managementContextQuery = useQuery({
    queryKey: queryKeys.users.managementContext(),
    queryFn: () => api.getUserManagementContext(),
    enabled: user?.role === 'SystemAdmin',
  })
  const departments = useMemo(() => departmentsQuery.data ?? [], [departmentsQuery.data])
  const users = useMemo(() => usersQuery.data ?? [], [usersQuery.data])
  const managementContext = managementContextQuery.data ?? null
  const ldapEnabled = !!managementContext?.ldapEnabled
  const loading = (departmentsQuery.isLoading && departments.length === 0)
    || (usersQuery.isLoading && users.length === 0)
  const debouncedDirectoryQuery = useDebouncedValue(directoryQuery)
  const shouldSearchDirectory = showForm
    && createMode === 'ldap'
    && ldapEnabled
    && debouncedDirectoryQuery.trim().length >= MIN_DEPARTMENT_SEARCH_LENGTH

  useEffect(() => {
    if (!ldapEnabled && createMode === 'ldap') {
      setCreateMode('manual')
    } else if (ldapEnabled && createMode === 'manual' && managementContext?.localUsersEnabled === false) {
      setCreateMode('ldap')
    }
  }, [createMode, ldapEnabled, managementContext?.localUsersEnabled])

  useEffect(() => {
    if (!shouldSearchDirectory) {
      return
    }

    let isActive = true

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

    return () => {
      isActive = false
    }
  }, [debouncedDirectoryQuery, shouldSearchDirectory, t])

  const directoryOptions = useMemo(() => {
    const map = new Map<string, string>()
    for (const result of directoryResults) {
      const name = result.department?.trim()
      if (!name) continue
      const key = name.toLocaleLowerCase('tr')
      if (!map.has(key)) map.set(key, name)
    }
    const query = directoryQuery.trim().toLocaleLowerCase('tr')
    return Array.from(map.values())
      .filter(name => !query || name.toLocaleLowerCase('tr').includes(query))
      .map(name => ({ id: name, label: name }))
  }, [directoryQuery, directoryResults])

  const resetCreateForm = () => {
    setNewName('')
    setDirectoryQuery('')
    setDirectoryResults([])
    setSelectedLdapDepartment(null)
  }

  const switchCreateMode = (mode: CreateMode) => {
    setCreateMode(mode)
    resetCreateForm()
  }

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!newName.trim()) {
      return
    }

    if (createMode === 'ldap' && !selectedLdapDepartment) {
      setError(t('departments.directoryDepartmentRequired'))
      return
    }

    try {
      const createdName = newName.trim()
      await api.createDepartment({
        name: createdName,
        departmentType: 'Birim',
        managerUserId: null,
        responsibleUserIds: [],
        sourceType: createMode === 'ldap' ? 'Ldap' : 'Manual',
      })
      // Oluşturunca form kapanıp listeye dönmesin — alanlar temizlenip form açık kalsın (card #2258).
      resetCreateForm()
      invalidateDepartments(queryClient)
      if (createMode === 'manual') {
        setConfirmDialog({
          title: t('departments.createSuccessTitle', 'Birim oluşturuldu'),
          titleTone: 'success',
          titleDivider: true,
          message: t('departments.createSuccess', '{{name}} birimi oluşturuldu.', { name: createdName }),
          confirmLabel: t('common.ok', 'Tamam'),
          variant: 'success',
          hideCancel: true,
          onConfirm: () => {},
        })
      }
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : t('common.error'))
    }
  }

  const localeCompareTr = (left: string, right: string) =>
    left.localeCompare(right, 'tr', { sensitivity: 'base' })

  /** Kullanıcı LDAP popup'larındaki iç liste kutusu — birim adları (card #1862). */
  const renderLdapDepartmentList = (title: string, names: string[], tone: 'default' | 'new' = 'default') => (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</p>
      <ul className="max-h-48 space-y-1.5 overflow-y-auto text-sm text-slate-800 [scrollbar-gutter:stable]">
        {[...names].sort(localeCompareTr).map(name => {
          const splitAt = tone === 'new' ? name.indexOf(' (') : -1
          const departmentName = splitAt >= 0 ? name.slice(0, splitAt) : name
          const userSuffix = splitAt >= 0 ? name.slice(splitAt) : ''
          return (
            <li key={name} className={`leading-snug font-semibold ${tone === 'new' ? '' : 'text-slate-950'}`}>
              <span className={tone === 'new' ? 'text-emerald-600' : undefined}>{departmentName}</span>
              {userSuffix ? <span className="text-slate-950">{userSuffix}</span> : null}
            </li>
          )
        })}
      </ul>
    </div>
  )

  // Anlık LDAP: ConfirmDialog sonuç; buton metni flicker yok (card #1862 reopen).
  const handlePullAllLdapDepartmentsClick = () => {
    if (!ldapEnabled || pullAllLdapLoading) return
    void handlePullAllLdapDepartments()
  }

  const handlePullAllLdapDepartments = async () => {
    setPullAllLdapLoading(true)
    setError('')
    // Ara "çalışıyor" ConfirmDialog'u KALDIRILDI (card #1862): "Evet" butonlu bir ilerleme
    // kutusu onay sorusu gibi görünüyor, sonra sonuç kutusuna dönüşünce kullanıcı iki ayrı
    // popup açılmış sanıyordu. Tek tık → tek sonuç kutusu; bekleme inline gösterilir
    // ("Tümünü Sil" butonundaki mevcut desenle aynı).
    const slowTimer = window.setTimeout(() => setPullAllLdapSlow(true), 250)

    try {
      // physicalDeliveryOfficeName listesi — OU yok (card #1838).
      const [departmentNames, directoryUsers] = await Promise.all([
        api.listDirectoryDepartments(),
        api.listDirectoryUsers().catch(() => [] as DirectoryUserLookup[]),
      ])
      const usersByDepartment = new Map<string, string[]>()
      for (const directoryUser of directoryUsers) {
        const departmentKey = directoryUser.department?.trim().toLocaleLowerCase('tr')
        const displayName = directoryUser.displayName?.trim()
        if (!departmentKey || !displayName) continue
        const names = usersByDepartment.get(departmentKey) ?? []
        if (!names.includes(displayName)) names.push(displayName)
        usersByDepartment.set(departmentKey, names)
      }
      const foundNamesByKey = new Map<string, string>()
      const listedResults: DirectoryUserLookup[] = []

      for (const rawName of departmentNames) {
        const name = rawName.trim()
        if (!name) continue
        const key = name.toLocaleLowerCase('tr')
        if (foundNamesByKey.has(key)) continue
        foundNamesByKey.set(key, name)
        listedResults.push({
          externalIdentityId: `ldap-unit:${key}`,
          username: name,
          displayName: name,
          email: null,
          department: name,
          alreadyLinked: false,
          existingUserId: null,
          title: null,
          phone: null,
        })
      }

      const listedNames = [...foundNamesByKey.values()]
      const existingKeys = new Set(departments.map(item => item.name.trim().toLocaleLowerCase('tr')))
      const newNames = listedNames.filter(name => !existingKeys.has(name.toLocaleLowerCase('tr')))

      setDirectoryResults(listedResults)
      setDirectoryQuery('')
      setSelectedLdapDepartment(null)
      setNewName('')

      // Yeni (sistemde olmayan) birim yoksa Users/Ekle ile aynı none mesajı; varsa yalnız onları listele (card #1862).
      if (newNames.length === 0) {
        setConfirmDialog({
          title: t('departments.liveLdapSync'),
          titleDivider: true,
          titleCompact: true,
          titleTone: 'danger',
          message: t('departments.addAllLdapNone'),
          confirmLabel: t('common.exit', 'Çıkış'),
          hideCancel: true,
          variant: 'destructive',
          onConfirm: () => {},
        })
        return
      }

      setConfirmDialog({
        title: t('departments.liveLdapSync'),
        titleDivider: true,
        titleCompact: true,
        titleTone: 'success',
        message: t('departments.pullAllLdapSuccess', { count: newNames.length }),
        details: renderLdapDepartmentList(
          t('departments.pullAllLdapListedTitle', { count: newNames.length }),
          newNames.map(name => {
            const users = usersByDepartment.get(name.toLocaleLowerCase('tr')) ?? []
            return users.length ? `${name} (${[...users].sort(localeCompareTr).join(', ')})` : name
          }),
          'new',
        ),
        confirmLabel: t('common.exit', 'Çıkış'),
        hideCancel: true,
        variant: 'primary',
        onConfirm: () => {},
      })
    } catch (pullError) {
      setConfirmDialog(null)
      setError(pullError instanceof Error ? pullError.message : t('common.error'))
    } finally {
      window.clearTimeout(slowTimer)
      setPullAllLdapSlow(false)
      setPullAllLdapLoading(false)
    }
  }

  const handleAddAllLdapDepartmentsClick = async () => {
    if (!ldapEnabled || addAllLdapLoading) return

    // Listeleme sırasında buton metnini değiştirme — flicker yok (card #1890).
    setError('')
    try {
      const departmentNames = await api.listDirectoryDepartments()
      const existingKeys = new Set(departments.map(item => item.name.trim().toLocaleLowerCase('tr')))
      const toAdd: string[] = []
      const seen = new Set<string>()

      for (const rawName of departmentNames) {
        const name = rawName.trim()
        if (!name) continue
        const key = name.toLocaleLowerCase('tr')
        if (seen.has(key) || existingKeys.has(key)) continue
        seen.add(key)
        toAdd.push(name)
      }

      if (toAdd.length === 0) {
        setConfirmDialog({
          title: t('departments.addAllLdap'),
          titleDivider: true,
          titleCompact: true,
          titleTone: 'danger',
          message: t('departments.addAllLdapNone'),
          confirmLabel: t('common.exit', 'Çıkış'),
          hideCancel: true,
          variant: 'destructive',
          onConfirm: () => {},
        })
        return
      }

      const runBulkAdd = async () => {
        setAddAllLdapLoading(true)
        setError('')
        setConfirmDialog(current => current
          ? {
              ...current,
              message: t('departments.addAllLdapWorking'),
              hideCancel: true,
              closeOnConfirm: false,
              details: undefined,
              onConfirm: () => {},
            }
          : current)
        try {
          const createdNames: string[] = []
          for (const name of toAdd) {
            await api.createDepartment({
              name,
              departmentType: 'Birim',
              managerUserId: null,
              responsibleUserIds: [],
              sourceType: 'Ldap',
            })
            createdNames.push(name)
          }
          invalidateDepartments(queryClient)
          setConfirmDialog({
            title: t('departments.addAllLdap'),
            titleDivider: true,
            titleCompact: true,
            titleTone: 'success',
            message: t('departments.addAllLdapSuccess', { count: createdNames.length }),
            details: renderLdapDepartmentList(
              t('departments.addAllLdapAddedTitle', { count: createdNames.length }),
              createdNames,
            ),
            confirmLabel: t('common.exit', 'Çıkış'),
            hideCancel: true,
            variant: 'primary',
            onConfirm: () => {},
          })
        } catch (createError) {
          setConfirmDialog(null)
          setError(createError instanceof Error ? createError.message : t('common.error'))
        } finally {
          setAddAllLdapLoading(false)
        }
      }

      // Kullanıcı LDAP ekle gibi: onay popup'ında eklenecek liste (card #1862).
      setConfirmDialog({
        title: t('departments.addAllLdap'),
        titleDivider: true,
        titleCompact: true,
        message: t('departments.addAllLdapConfirm', { count: toAdd.length }),
        details: renderLdapDepartmentList(
          t('departments.addAllLdapWillAddTitle', { count: toAdd.length }),
          toAdd,
        ),
        confirmLabel: t('common.add', 'Ekle'),
        cancelLabel: t('common.exit', 'Çıkış'),
        cancelVariant: 'destructive',
        variant: 'primary',
        closeOnConfirm: false,
        onConfirm: () => void runBulkAdd(),
      })
    } catch (listError) {
      setConfirmDialog(null)
      setError(listError instanceof Error ? listError.message : t('common.error'))
    }
  }

  const handleDeleteAllLdapDepartmentsClick = () => {
    if (!ldapEnabled || deleteAllLdapLoading) {
      return
    }

    setConfirmDialog({
      title: t('departments.deleteAllLdap'),
      titleDivider: true,
      titleCompact: true,
      titleTone: 'danger',
      message: t('departments.deleteAllLdapConfirm'),
      confirmLabel: t('common.delete', 'Sil'),
      cancelLabel: t('common.cancel', 'İptal'),
      variant: 'destructive',
      closeOnConfirm: false,
      onConfirm: () => runDeleteAllLdapDepartments(),
    })
  }

  const runDeleteAllLdapDepartments = async () => {
    setDeleteAllLdapLoading(true)
    setError('')
    setConfirmDialog(current => current
      ? {
          ...current,
          message: t('departments.deleteAllLdapWorking'),
          hideCancel: true,
          closeOnConfirm: false,
          onConfirm: () => {},
        }
      : current)
    try {
      const result = await api.deleteUnusedLdapDepartments()
      invalidateDepartments(queryClient)
      setConfirmDialog({
        title: t('departments.deleteAllLdap'),
        titleDivider: true,
        titleCompact: true,
        titleTone: result.deletedCount > 0 ? 'success' : 'danger',
        message: result.deletedCount > 0
          ? t('departments.deleteAllLdapSuccess', { count: result.deletedCount })
          : t('departments.deleteAllLdapNone'),
        confirmLabel: t('common.exit', 'Çıkış'),
        hideCancel: true,
        variant: 'destructive',
        onConfirm: () => {},
      })
    } catch (deleteError) {
      setConfirmDialog(null)
      setError(deleteError instanceof Error ? deleteError.message : t('common.error'))
    } finally {
      setDeleteAllLdapLoading(false)
    }
  }

  const startEdit = (department: Department) => {
    setEditId(department.departmentId)
    setEditName(department.name)
    setEditTypeOriginal(department.departmentType)
    // Tür default Birim; Yönetim ise koru (card #1720).
    setEditType(department.departmentType === 'Administration' ? 'Administration' : 'Birim')
    setEditManagerUserId(department.managerUserId ?? '')
    setEditResponsibleUserIds(department.responsibleUserIds ?? [])
    setDeleteConfirmId(null)
    setManagerAssignId(null)
  }

  const cancelEdit = () => {
    setEditId(null)
    setEditName('')
    setEditType('')
    setEditTypeOriginal('')
    setEditManagerUserId('')
    setEditResponsibleUserIds([])
  }

  const handleUpdate = async (departmentId: string) => {
    if (!editName.trim()) {
      return
    }

    try {
      await api.updateDepartment(departmentId, {
        name: editName.trim(),
        departmentType: editType || editTypeOriginal || 'Birim',
        managerUserId: editManagerUserId || null,
        responsibleUserIds: editResponsibleUserIds,
      })
      cancelEdit()
      emitPageToast(t('departments.updateSuccess', '{{name}} birimi güncellendi.', { name: editName.trim() }))
      invalidateDepartments(queryClient)
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : t('common.error'))
    }
  }

  const handleDelete = async (departmentId: string) => {
    try {
      await api.deleteDepartment(departmentId)
      setDeleteConfirmId(null)
      invalidateDepartments(queryClient)
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : t('common.error'))
    }
  }

  // Yönetici Ata: Müdür + Sorumlular inline kaydı (card #1854 reopen / #r446).
  const saveManagerAssign = async (department: Department) => {
    setManagerAssignSavingId(department.departmentId)
    setError('')
    try {
      const updated = await api.updateDepartment(department.departmentId, {
        name: department.name,
        departmentType: department.departmentType,
        managerUserId: editManagerUserId || null,
        responsibleUserIds: editResponsibleUserIds,
      })
      queryClient.setQueryData<Department[]>(
        queryKeys.departments.list(),
        current => current?.map(item => item.departmentId === updated.departmentId ? updated : item) ?? [updated],
      )
      invalidateDepartments(queryClient)
      invalidateUsers(queryClient)
      setManagerAssignId(null)
      setEditManagerUserId('')
      setEditResponsibleUserIds([])
    } catch (assignError) {
      setError(assignError instanceof Error ? assignError.message : t('common.error'))
    } finally {
      setManagerAssignSavingId(null)
    }
  }

  const startManagerAssign = (department: Department) => {
    setManagerAssignId(department.departmentId)
    setEditManagerUserId(department.managerUserId ?? '')
    setEditResponsibleUserIds(department.responsibleUserIds ?? [])
    setEditId(null)
    setDeleteConfirmId(null)
  }

  const typeSummary = useMemo(() => {
    const directorateCount = departments.filter(department =>
      department.name.normalize('NFC').toLocaleLowerCase('tr').includes('müdür'),
    ).length
    return {
      Mudurluk: directorateCount,
      Birim: departments.length - directorateCount,
    }
  }, [departments])

  const getUserName = (userId?: string | null) => users.find(item => item.userId === userId)?.displayName ?? null
  // managerUserId yoksa birimdeki Manager rolündeki (Sorumlu listesi dışı) kullanıcıyı göster (card #1854 / #r513).
  const getDepartmentManagerName = (department: Department) => {
    if (department.managerUserId) {
      return getUserName(department.managerUserId)
    }
    const responsibleIds = new Set(department.responsibleUserIds ?? [])
    return users.find(item =>
      item.departmentId === department.departmentId
      && item.roleCode === 'Manager'
      && item.isActive
      && !responsibleIds.has(item.userId),
    )?.displayName ?? null
  }
  const getManagerCandidates = () => [...users.filter(item => item.isActive)]
    .sort((a, b) => localeCompareTr(a.displayName, b.displayName))
  const userBelongsToDepartment = (item: User, departmentId?: string) => {
    if (!departmentId) return true
    return userWorksInDepartment(item, departmentId)
  }
  const getDepartmentUsers = (departmentId?: string) => users.filter(item => item.isActive && userBelongsToDepartment(item, departmentId))
  const getUserOptions = (sourceUsers: User[]) => sourceUsers
    .map(item => ({ value: item.userId, label: item.displayName }))
    .sort((a, b) => localeCompareTr(a.label, b.label))
  const canEditDepartment = (department: Department) => user?.role === 'SystemAdmin' || department.managerUserId === user?.userId

  const departmentRows = useMemo(
    () => departments.map(department => {
      const assigned = department.managerUserId
        ? users.find(item => item.userId === department.managerUserId)?.displayName
        : null
      const roleFallback = assigned
        ? null
        : users.find(item =>
          item.departmentId === department.departmentId
          && item.roleCode === 'Manager'
          && item.isActive
          && !(department.responsibleUserIds ?? []).includes(item.userId),
        )?.displayName
      const responsibleNames = (department.responsibleUserIds ?? [])
        .map(id => users.find(item => item.userId === id)?.displayName)
        .filter(Boolean)
        .join(' ')
      return {
        ...department,
        managerName: assigned ?? roleFallback ?? '—',
        responsibleNames,
      }
    }),
    [departments, users],
  )
  const sortedDepts = useMemo(() => {
    if (deptSortKey) return sortDepts(departmentRows)
    // Varsayılan: birim adı alfabetik (TR) (card #1856).
    return [...departmentRows].sort((a, b) =>
      a.name.localeCompare(b.name, 'tr', { sensitivity: 'base' }))
  }, [departmentRows, deptSortKey, sortDepts])
  const columnFilteredDepts = useMemo(() => {
    if (serverPaged) return departmentRows
    const trimmedSearch = deptSearchText.trim()
    const searchNormalized = trimmedSearch.length >= MIN_DEPARTMENT_SEARCH_LENGTH
      ? trimmedSearch.toLocaleLowerCase('tr')
      : ''
    return sortedDepts.filter(department => {
      if (searchNormalized) {
        if (!department.name.toLocaleLowerCase('tr').includes(searchNormalized)) return false
      }
      return deptMatchesFilters(department)
    })
  }, [sortedDepts, deptMatchesFilters, deptSearchText, serverPaged, departmentRows])

  const handleDeptFilter = (key: string, value: string) => {
    setDeptFilter(key, value)
    setDeptPage(1)
  }

  useEffect(() => {
    setDeptPage(1)
  }, [deptSearchText])

  const handleDeptSort = (key: string) => {
    toggleDeptSort(key)
    setDeptPage(1)
  }

  const handleDeptPageSizeChange = (size: number) => {
    setDeptPageSize(size)
    setDeptPage(1)
  }

  const deptTotalCount = serverPaged ? (serverTotalCount ?? 0) : columnFilteredDepts.length
  const deptTotalPages = Math.max(1, Math.ceil(deptTotalCount / deptPageSize) || 1)
  const deptSafePage = Math.min(deptPage, deptTotalPages)
  const pagedDepts = useMemo(() => {
    if (serverPaged) return columnFilteredDepts
    const start = (deptSafePage - 1) * deptPageSize
    return columnFilteredDepts.slice(start, start + deptPageSize)
  }, [deptSafePage, deptPageSize, columnFilteredDepts, serverPaged])
  const editingDepartment = departments.find(department => department.departmentId === editId) ?? null
  const isEditingLdapDepartment = editingDepartment?.sourceType === 'Ldap'

  if (loading) {
    return <div className="loading">{t('common.loading')}</div>
  }

  return (
    <div className="page-stack desktop-page-shell admin-surface-page">
      <header className="sticky-page-header">
        <div className="page-header-row">
          <div className="space-y-1">
            <h1 className="page-title">{t('departments.title')}</h1>
            <p className="page-subtitle">{t('departments.subtitle')}</p>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-3">
            <div className="admin-page-header-stats hidden items-center gap-3 lg:flex">
              <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-white">
                <Building2 className="size-4 shrink-0 text-white/90" aria-hidden="true" />
                <div>
                  <div className="text-[0.62rem] font-semibold uppercase tracking-[0.06em] text-white/75">{t('departments.total')}</div>
                  <div className="text-base font-extrabold leading-none tabular-nums">{departments.length}</div>
                </div>
              </div>
              <div className="flex max-w-[18rem] flex-wrap items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5">
                <Layers3 className="size-4 shrink-0 text-white/90" aria-hidden="true" />
                <div className="inline-actions">
                  {Object.entries(typeSummary).map(([type, count]) => (
                    <StatusPill key={type} className="!bg-white/15 !text-white !ring-white/20">{getDepartmentTypeLabel(t, type)}: {count}</StatusPill>
                  ))}
                </div>
              </div>
            </div>
            <Button
              type="button"
              variant={showForm ? 'destructive' : 'primary'}
              onClick={() => {
                setShowForm(current => {
                  const next = !current
                  if (!next) {
                    resetCreateForm()
                  } else {
                    // Yeni Birim: varsayılan Oluşturma Modu LDAP (card #r449).
                    setCreateMode(ldapEnabled ? 'ldap' : 'manual')
                    // Açık/yarım kalan satır aksiyonlarını kapat (Yönetici Ata / Sil / Düzenle) (#r453).
                    setManagerAssignId(null)
                    setManagerAssignSavingId(null)
                    setEditManagerUserId('')
                    setEditResponsibleUserIds([])
                    setDeleteConfirmId(null)
                    setEditId(null)
                  }
                  return next
                })
              }}
            >
              <span className="inline-grid place-items-center">
                <span className="invisible col-start-1 row-start-1 whitespace-nowrap" aria-hidden="true">{t('departments.bannerNew', 'Yeni Birim/Detaylar')}</span>
                <span className="col-start-1 row-start-1 whitespace-nowrap">{showForm ? t('common.cancel') : t('departments.bannerNew', 'Yeni Birim/Detaylar')}</span>
              </span>
            </Button>
          </div>
        </div>
      </header>

      {error ? <div className="error">{t('common.error')}: {error}</div> : null}

      {showForm ? (
        <form className="form-card page-stack shrink-0" onSubmit={handleCreate}>
          <div className="page-header-row">
            <div>
              <h2 className="text-xl font-extrabold text-slate-950">{t('departments.newFormTitle')}</h2>
              <p className="helper-copy">{t('departments.newFormDescription')}</p>
              {!ldapEnabled ? (
                <p className="helper-copy">{t('departments.ldapNotConfiguredHint', "Ldap ayarı yapıldıktan sonra LDAP'tan veri çekilebilir.")}</p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-2">
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              <span>{t('departments.createMode')}</span>
              <div className="segmented-control">
                {ldapEnabled ? (
                  <button
                    className={createMode === 'ldap' ? 'active create-mode-ldap-pulse' : ''}
                    onClick={() => switchCreateMode('ldap')}
                    type="button"
                  >
                    {t('departments.ldapMode')}
                  </button>
                ) : null}
                {managementContext?.localUsersEnabled !== false ? (
                  <button className={createMode === 'manual' ? 'active' : ''} onClick={() => switchCreateMode('manual')} type="button">
                    {t('departments.manualMode')}
                  </button>
                ) : null}
              </div>
            </label>
            <p className="helper-copy">
              {createMode === 'ldap' ? t('departments.sourceLdapHint') : t('departments.sourceManualHint')}
            </p>
            {createMode === 'ldap' ? (
              <p className="helper-copy text-red-600/90">{t('departments.deleteAllLdapHint')}</p>
            ) : null}
          </div>

          {createMode === 'ldap' && ldapEnabled ? (
            <div className="section-card page-stack">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="ldap-section-title text-lg font-extrabold text-slate-950">{t('departments.directorySearch')}</h3>
                <button
                  type="button"
                  className="text-sm font-bold text-[color:var(--color-primary)] underline-offset-2 hover:underline disabled:opacity-60"
                  disabled={pullAllLdapLoading}
                  onClick={() => handlePullAllLdapDepartmentsClick()}
                >
                  {t('departments.liveLdapSync')}
                </button>
                {pullAllLdapSlow ? (
                  <span className="text-xs font-medium text-slate-500" role="status" aria-live="polite">
                    {t('departments.liveLdapSyncWorking')}
                  </span>
                ) : null}
                <button
                  type="button"
                  className="text-sm font-bold text-[color:var(--color-primary)] underline-offset-2 hover:underline disabled:opacity-60"
                  disabled={addAllLdapLoading || pullAllLdapLoading}
                  onClick={() => void handleAddAllLdapDepartmentsClick()}
                >
                  {t('departments.addAllLdap')}
                </button>
                <button
                  type="button"
                  className="text-sm font-bold text-red-600 underline-offset-2 hover:underline disabled:opacity-60"
                  disabled={addAllLdapLoading || pullAllLdapLoading || deleteAllLdapLoading}
                  onClick={handleDeleteAllLdapDepartmentsClick}
                >
                  {deleteAllLdapLoading ? t('departments.deleteAllLdapWorking') : t('departments.deleteAllLdap')}
                </button>
              </div>
              <p className="helper-copy">{t('departments.directorySearchDescription')}</p>
              <AutocompleteField
                ariaLabel={t('departments.directorySearchAria')}
                emptyMessage={t('departments.directorySearchEmpty')}
                loadingMessage={t('departments.directorySearchLoading')}
                options={directoryOptions}
                placeholder={t('departments.directorySearchPlaceholder')}
                value={directoryQuery}
                onOptionSelect={option => {
                  setSelectedLdapDepartment(option.label)
                  setDirectoryQuery(option.label)
                  setNewName(option.label)
                }}
                onValueChange={value => {
                  setDirectoryQuery(value)
                  if (value.trim().length < MIN_DEPARTMENT_SEARCH_LENGTH) {
                    setDirectoryResults([])
                  }
                  if (!value.trim()) {
                    setSelectedLdapDepartment(null)
                    setNewName('')
                  }
                }}
              />
              {selectedLdapDepartment ? (
                <div className="section-card">
                  <div className="font-semibold text-slate-950">{selectedLdapDepartment}</div>
                  <p className="helper-copy mt-1">{t('departments.directoryDepartmentSelected')}</p>
                </div>
              ) : null}
            </div>
          ) : null}

          {createMode === 'manual' || !ldapEnabled ? (
            <label className="grid gap-2 text-sm font-semibold text-slate-700 max-w-md">
              <span>{t('departments.name')}</span>
              <input
                className="field-input"
                placeholder={t('departments.namePlaceholder')}
                type="text"
                value={newName}
                onChange={event => setNewName(event.target.value)}
              />
            </label>
          ) : null}
          <div className="inline-actions">
            <Button
              type="submit"
              disabled={createMode === 'ldap' && (!selectedLdapDepartment || !newName.trim())}
            >
              {t('common.create')}
            </Button>
          </div>
        </form>
      ) : null}

      <section className="section-card desktop-page-fill">
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2.5 sm:px-5">
          <ClearPieFilterLink hasColumnFilters={hasActiveDeptColumnFilters} onClearColumnFilters={clearDeptFilters} />
          <div className="relative w-[25%] min-w-[10rem] max-w-[20rem] shrink-0">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={deptSearchText}
              onChange={event => setDeptSearchText(event.target.value)}
              placeholder={t('departments.search', 'Birim adı ara…')}
              className="citizen-directory-search-input field-input w-full pl-8 text-sm"
            />
          </div>
          {(deptSearchText || Object.values(deptFilters).some(Boolean)) ? (
            <Button type="button" size="sm" variant="secondary" onClick={() => { setDeptSearchText(''); clearDeptFilters() }}>
              {t('common.reset', 'Temizle')}
            </Button>
          ) : null}
        </div>
        <div className="table-wrap desktop-panel-scroll">
          <table className="data-table data-table--zebra departments-table">
            <thead>
              <tr>
                <th className="w-12 text-center">{t('common.rowNo', 'Sıra')}</th>
                <FilterableTh
                  filterKey="name"
                  filterValue={deptFilters['name'] ?? ''}
                  onFilter={handleDeptFilter}
                  sortKey="name"
                  currentSortKey={deptSortKey}
                  sortDir={deptSortDir}
                  onSort={handleDeptSort}
                >
                  {t('departments.name')}
                </FilterableTh>
                <FilterableTh
                  filterKey="managerName"
                  filterValue={deptFilters['managerName'] ?? ''}
                  onFilter={handleDeptFilter}
                  sortKey="managerName"
                  currentSortKey={deptSortKey}
                  sortDir={deptSortDir}
                  onSort={handleDeptSort}
                >
                  {t('departments.manager', 'Müdür')}
                </FilterableTh>
                <th>{t('departments.responsibles', 'Sorumlular')}</th>
                <th className="w-64 text-center">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {pagedDepts.map((department, deptRowIndex) => {
                const isManagerAssigning = managerAssignId === department.departmentId
                const isManagerSaving = managerAssignSavingId === department.departmentId

                return (
                  <tr key={department.departmentId}>
                    <td className="text-center text-xs font-bold tabular-nums text-slate-400">{(deptSafePage - 1) * deptPageSize + deptRowIndex + 1}</td>
                    <td className="font-semibold">{department.name}</td>
                    <td>
                      {isManagerAssigning ? (
                        <SingleSelectDropdown
                          options={getManagerCandidates().map(item => ({
                            value: item.userId,
                            label: item.displayName,
                          }))}
                          value={editManagerUserId}
                          onChange={value => setEditManagerUserId(value)}
                          placeholder={t('departments.selectManager', 'Müdür seçiniz...')}
                          disabled={isManagerSaving}
                          searchable
                          searchPlaceholder={t('common.search', 'Ara...')}
                          className="min-w-52"
                          triggerClassName="text-xs"
                          menuClassName="departments-manager-assign-menu"
                          menuScrollClassName="users-edit-dropdown-menu-scroll"
                          deselectOnReselect
                        />
                      ) : (
                        <EmptyCell value={getDepartmentManagerName(department)} />
                      )}
                    </td>
                    <td className="text-center">
                      {isManagerAssigning ? (
                        <MultiSelectDropdown
                          options={getUserOptions(getDepartmentUsers(department.departmentId))}
                          value={editResponsibleUserIds}
                          onChange={setEditResponsibleUserIds}
                          placeholder={t('departments.selectResponsible', 'Sorumlu seçiniz...')}
                          emptyText={t('departments.responsiblesEmpty', 'Seçilebilir sorumlu yok')}
                          searchable
                          searchPlaceholder={t('common.search', 'Ara...')}
                          className="min-w-52"
                          triggerClassName="text-xs"
                          disabled={isManagerSaving}
                          menuClassName="departments-manager-assign-menu users-edit-dropdown-menu-scroll"
                        />
                      ) : (
                        <div className="flex flex-wrap justify-center gap-1">
                          {(department.responsibleUserIds ?? []).length > 0
                            ? department.responsibleUserIds.map(responsibleUserId => (
                                <StatusPill key={responsibleUserId} tone="info">{getUserName(responsibleUserId) ?? '—'}</StatusPill>
                              ))
                            : <EmptyCell />}
                        </div>
                      )}
                    </td>
                    <td className="actions-column text-center">
                        {deleteConfirmId === department.departmentId ? (
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-xs text-red-600">{t('departments.deleteConfirm', { name: department.name })}</span>
                            <div className="inline-actions departments-delete-confirm-actions justify-center">
                              <Button size="sm" variant="destructive" onClick={() => void handleDelete(department.departmentId)}>
                                {t('common.delete')}
                              </Button>
                              <Button size="sm" variant="secondary" onClick={() => setDeleteConfirmId(null)}>
                                {t('common.cancel')}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="row-actions justify-center">
                            {canEditDepartment(department) ? (
                              <>
                                {isManagerAssigning ? (
                                  <>
                                    <Button size="default" variant="primary" className="departments-manager-assign-actions-btn" onClick={() => void saveManagerAssign(department)} disabled={isManagerSaving}>
                                      {t('common.save', 'Kaydet')}
                                    </Button>
                                    <Button size="default" variant="secondary" className="departments-manager-assign-actions-btn" onClick={() => { setManagerAssignId(null); setEditManagerUserId(''); setEditResponsibleUserIds([]) }} disabled={isManagerSaving}>
                                      {t('common.cancel')}
                                    </Button>
                                  </>
                                ) : (
                                  <Button size="sm" variant="secondary" onClick={() => startManagerAssign(department)}>
                                    {t('departments.assignManager', 'Yönetici Ata')}
                                  </Button>
                                )}
                                <button className="icon-action icon-action--labeled icon-action--lg" title={t('common.edit')} aria-label={t('common.edit')} type="button" onClick={() => startEdit(department)}>
                                  <PenLine className="size-4" strokeWidth={1.75} aria-hidden="true" />
                                  <span>{t('common.edit')}</span>
                                </button>
                              </>
                            ) : null}
                            <button className="icon-action icon-action--labeled icon-action--lg danger" title={t('common.delete')} aria-label={t('common.delete')} type="button" onClick={() => { setDeleteConfirmId(department.departmentId); setEditId(null); setManagerAssignId(null) }}>
                              <Trash2 className="size-4" />
                              <span>{t('common.delete')}</span>
                            </button>
                          </div>
                        )}
                    </td>
                  </tr>
                )
              })}
              {pagedDepts.length === 0 ? (
                <TableEmptyStateRows columnCount={5} message={t('departments.empty')} />
              ) : null}
            </tbody>
          </table>
        </div>
        <TablePagination
          totalCount={deptTotalCount}
          pageSize={deptPageSize}
          currentPage={deptSafePage}
          onPageSizeChange={handleDeptPageSizeChange}
          onPageChange={setDeptPage}
        />
      </section>

      {editId ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
          <form className="w-full max-w-2xl rounded-[var(--radius-2xl)] bg-white p-6 shadow-2xl" onSubmit={event => { event.preventDefault(); void handleUpdate(editId) }} onClick={event => event.stopPropagation()}>
            <div className="page-header-row mb-5">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950">{t('departments.editFormTitle')}</h2>
                <p className="helper-copy">{t('departments.newFormDescription')}</p>
              </div>
              <button className="icon-btn text-slate-400" title={t('common.cancel')} type="button" onClick={cancelEdit}>
                <X className="size-4" />
              </button>
            </div>
            {isEditingLdapDepartment ? (
              <>
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
                  {t('departments.ldapReadOnly')}
                </div>
                <div className="mt-5 flex justify-end gap-2">
                  <Button type="button" variant="secondary" onClick={cancelEdit}>{t('common.close', 'Kapat')}</Button>
                </div>
              </>
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="grid gap-2 text-sm font-semibold text-slate-700">
                    <span>{t('departments.name')}</span>
                    <input className="field-input" type="text" value={editName} onChange={event => setEditName(event.target.value)} />
                  </label>
                  <div className="grid gap-2 text-sm font-semibold text-slate-700 md:col-span-2">
                    <span>{editType === 'Administration' ? t('departments.administrator') : t('departments.manager', 'Müdür')}</span>
                    <SingleSelectDropdown
                      options={[
                        { value: '', label: t('common.optional', '— Seçin (opsiyonel)') },
                        ...getManagerCandidates().map(item => ({
                          value: item.userId,
                          label: item.displayName,
                        })),
                      ]}
                      value={editManagerUserId}
                      onChange={setEditManagerUserId}
                      placeholder={t('common.optional', '— Seçin (opsiyonel)')}
                      searchable
                      searchPlaceholder={t('common.search', 'Ara...')}
                      deselectOnReselect
                    />
                  </div>
                  <div className="grid gap-2 text-sm font-semibold text-slate-700 md:col-span-2">
                    <span>{t('departments.responsibles', 'Sorumlular')}</span>
                    <MultiSelectDropdown
                      options={getUserOptions(getDepartmentUsers(editId))}
                      value={editResponsibleUserIds}
                      onChange={setEditResponsibleUserIds}
                      placeholder={t('departments.responsiblesPlaceholder', 'Sorumlu kullanıcı seçin')}
                      emptyText={t('departments.responsiblesEmpty', 'Aktif kullanıcı bulunmuyor.')}
                      searchable
                      searchPlaceholder={t('common.search', 'Ara...')}
                    />
                    <span className="helper-copy">{t('departments.responsiblesHelp', 'Birden fazla kullanıcı seçebilirsiniz.')}</span>
                  </div>
                </div>
                <div className="mt-5 flex justify-end gap-2">
                  <Button type="button" variant="secondary" onClick={cancelEdit}>{t('common.cancel')}</Button>
                  <Button type="submit">{t('common.save')}</Button>
                </div>
              </>
            )}
          </form>
        </div>
      ) : null}

      <ConfirmDialog state={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </div>
  )
}
