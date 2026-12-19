import { Building2, FileText, Paperclip, Phone, Send, Workflow } from 'lucide-react'
import { SimpleImageAttachmentIcon } from '../components/ui/SimpleImageAttachmentIcon'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'
import { invalidateJobs, invalidateSocialMessages } from '../api/cacheInvalidation'
import { muteNewRecordSoundWhileMounted, suppressNewRecordSound } from '../utils/newRecordSoundSuppress'
import { getActiveDepartmentId } from '../api/http'
import { Button } from '../components/ui/button'
import { ChannelIcon } from '../components/ui/channel-icon'
import { RequestTagAddButton, RequestTagPicker } from '../components/RequestTagDialog'
import { DateTimePicker } from '../components/ui/date-time-picker'
import {
  earliestDueDatePickerValue,
  clampDueDatePickerValue,
  earliestStartDatePickerValue,
  clampStartDatePickerValue,
  earliestDueDateRelativeToStart,
  clampDueDateRelativeToStart,
} from '../utils/dateTimePicker'
import { RichTextEditor } from '../components/ui/RichTextEditor'
import { ConfirmDialog, type ConfirmDialogState } from '../components/ui/confirm-dialog'
import { emitPageToast } from '../components/ui/pageToast'
import { AttachmentUploadProgressBar } from '../components/ui/attachment-upload-progress'
import { useLocalFileSelectProgress } from '../hooks/useLocalFileSelectProgress'
import { unlockDocumentPointers } from '../utils/filePickerUnlock'
import { pickAttachmentFiles, supportsAttachmentFilePicker } from '../utils/attachmentFilePicker'
import { SingleSelectDropdown } from '../components/ui/single-select-dropdown'
import { AddressCoordinatesField, CbsStreetNoDropdowns } from '../components/address/CbsStreetNoDropdowns'
import { useAuth } from '../context/AuthContext'
import { isModuleUsable } from '../lib/licenseModules'
import { getDefaultLandingPath } from '../lib/rolePageAccess'
import { userWorksInDepartment } from '../utils/userDepartments'
import type { Department, RequestTag, User } from '../types/platform'
import { isPresidencyLevelDepartment } from '../utils/departments'
import { lowercaseFileExtension } from '../utils/fileNameDisplay'
import { getNeighborhoodsForDistrict } from '../data/izmir-locations'
import { useMunicipalityDistrictId } from '../hooks/useMunicipalityDistrictId'
import { useWeekendSlaDueDateMin } from '../hooks/useWeekendSlaDueDateMin'
import { prioritySelectOptions, stringListSelectOptions, yesNoSelectOptions } from '../utils/formDropdownOptions'
import {
  ensureLeadingCapitalRichText,
  ensureLeadingCapitalTr,
  normalizeTitleCaseField,
} from '../utils/textNormalization'
import { ADDRESS_OPEN_ADDRESS_MAX_LENGTH } from '../utils/addressLimits'
import { formatCoordinatePair, originalGoogleMapsUrl, resolveCitizenRequestCoordinatesField } from '../utils/coordinates'
import { enrichEmptyAddressFromMapsLink, resolveGoogleMapsCoordinatePair } from '../utils/googleMapsReverseGeocode'
import {
  ATTACHMENT_FILE_ACCEPT,
  attachmentFileExtension,
  isAllowedAttachmentFileName,
} from '../utils/attachmentAccept'
import {
  ATTACHMENT_MAX_TOTAL_BYTES,
  exceedsAttachmentTotalLimit,
  sumFileSizes,
} from '../utils/attachmentLimits'
import { CountryCallingCodeSelect } from '../components/ui/country-calling-code-select'
import { formatCitizenPhoneDisplay } from '../utils/citizenRequests'
import {
  DEFAULT_PHONE_COUNTRY_ISO,
  getCountryCallingCode,
  sanitizeForeignNationalInput,
  splitCitizenPhone,
  tryParsePastedCitizenPhone,
  validateCitizenPhoneInput,
} from '../utils/countryCallingCodes'
import { getPhoneNsnLength } from '../utils/phoneNationalLengths'
import { formatTrNationalGrouped, sanitizeMobilePhoneInput } from '../utils/phoneNormalization'

type RequestKind = 'internal' | 'external' | 'citizen'

interface InternalFormState {
  title: string
  description: string
  priority: string
  dueDateUtc: string
  isProject: boolean
  ownerDepartmentId: string
  /** Tek görev sahibi; boş string = birim havuzu */
  ownerUserIds: string[]
  neighborhood: string
  street: string
  streetNo: string
  openAddress: string
  coordinates: string
}

interface ExternalFormState extends InternalFormState {
  ownerDepartmentId: string
  targetDepartmentId: string
  startDateUtc: string
}

interface CitizenFormState {
  channel: string
  citizenHandle: string
  citizenPhone: string
  phoneCountryIso: string
  content: string
  category: string
  latitude: string
  longitude: string
  title: string
  targetDepartmentId: string
  priority: string
  isProject: boolean
  startDateUtc: string
  dueDateUtc: string
  neighborhood: string
  street: string
  streetNo: string
  openAddress: string
  coordinates: string
  citizenNeighborhood: string
  citizenStreet: string
  citizenStreetNo: string
  citizenOpenAddress: string
}

const EMPTY_INTERNAL_FORM: InternalFormState = {
  title: '',
  description: '',
  priority: 'Normal',
  dueDateUtc: '',
  isProject: false,
  ownerDepartmentId: '',
  ownerUserIds: [''],
  neighborhood: '',
  street: '',
  streetNo: '',
  openAddress: '',
  coordinates: '',
}

const EMPTY_EXTERNAL_FORM: ExternalFormState = {
  ...EMPTY_INTERNAL_FORM,
  ownerDepartmentId: '',
  targetDepartmentId: '',
  startDateUtc: '',
}

const EMPTY_CITIZEN_FORM: CitizenFormState = {
  channel: 'Phone',
  citizenHandle: '',
  citizenPhone: '',
  phoneCountryIso: DEFAULT_PHONE_COUNTRY_ISO,
  content: '',
  category: '',
  latitude: '',
  longitude: '',
  title: '',
  targetDepartmentId: '',
  priority: 'Normal',
  isProject: false,
  startDateUtc: '',
  dueDateUtc: '',
  neighborhood: '',
  street: '',
  streetNo: '',
  openAddress: '',
  coordinates: '',
  citizenNeighborhood: '',
  citizenStreet: '',
  citizenStreetNo: '',
  citizenOpenAddress: '',
}

const CITIZEN_CHANNELS = ['Phone'] as const
const OWNER_TASK_NOTES_PREFIX = 'ccc:owner-task-request:v1:'

async function coordinatesFromForm(
  raw: string | null | undefined,
  neighborhood: string,
  street: string,
): Promise<{ latitude?: number; longitude?: number }> {
  if (!neighborhood.trim() && !street.trim()) return {}
  const trimmed = raw?.trim() ?? ''
  if (!trimmed) return {}
  return (await resolveGoogleMapsCoordinatePair(trimmed)) ?? {}
}

function getRequestedOwnerUserIds(
  departments: { role: string; notes?: string | null }[],
  tasks: { ownerUserId?: string | null; assignedUserId: string | null }[],
) {
  const ownerDepartmentNotes = departments.find(department => department.role === 'Owner')?.notes
  if (ownerDepartmentNotes?.startsWith(OWNER_TASK_NOTES_PREFIX)) {
    try {
      const parsed = JSON.parse(ownerDepartmentNotes.slice(OWNER_TASK_NOTES_PREFIX.length)) as { ownerUserIds?: string[] }
      const ownerUserIds = parsed.ownerUserIds?.filter(id => typeof id === 'string' && id.trim() !== '') ?? []
      if (ownerUserIds.length > 0) {
        return [...new Set(ownerUserIds)]
      }
    } catch {
      // Ignore malformed historical payloads and fall back to current task assignments.
    }
  }

  const fallbackUserIds = tasks
    .map(task => task.ownerUserId ?? task.assignedUserId)
    .filter((id): id is string => typeof id === 'string' && id.trim() !== '')

  return fallbackUserIds.length > 0 ? [...new Set(fallbackUserIds)] : ['']
}

const MAX_FILE_SIZE = ATTACHMENT_MAX_TOTAL_BYTES

function pendingFileIcon(name: string) {
  return ['.jpg', '.jpeg', '.png'].includes(attachmentFileExtension(name)) ? SimpleImageAttachmentIcon : FileText
}

function validateFile(file: File): string | null {
  if (!isAllowedAttachmentFileName(file.name)) {
    return 'Yalnızca resim (JPG, PNG), video (MP4, MOV, WEBM), PDF ve Office dosyaları yüklenebilir.'
  }
  if (file.size > MAX_FILE_SIZE) {
    return 'Dosya boyutu 5 MB\'ı aşamaz.'
  }
  return null
}

function validatePendingBatch(existing: File[], incoming: File[]): string | null {
  for (const file of incoming) {
    const err = validateFile(file)
    if (err) return err
  }
  if (exceedsAttachmentTotalLimit(sumFileSizes(existing), sumFileSizes(incoming))) {
    return 'Dosyaların toplam boyutu 5 MB\'ı aşamaz.'
  }
  return null
}

function isRequestKind(value: string | null): value is RequestKind {
  return value === 'internal' || value === 'external' || value === 'citizen'
}

function toApiDateTime(value: string) {
  return value ? new Date(value).toISOString() : null
}

function toApiDueDateTime(value: string) {
  if (!value) return null
  return new Date(clampDueDatePickerValue(value)).toISOString()
}

function hasRichTextContent(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .trim()
    .length > 0
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function toRichTextContent(value: string): string {
  if (!value.trim()) return ''
  return value.includes('<') ? value : `<p>${escapeHtml(value)}</p>`
}

// Only the four-line mobile envelope separates the incident address from the description.
function mobileRequestFields(channel: string, content: string) {
  if (channel !== 'MobileApp') return null
  const match = /^Talep Başlığı: (.+)\r?\nAçıklama: (.+)\r?\nAdres Tarifi: (.+)\r?\nMobil referans: LM-[0-9A-F]{8}$/.exec(content)
  if (!match) return null
  return {
    title: match[1].slice(0, 50),
    content: `<p>${escapeHtml(match[2])}</p>`,
    openAddress: match[3],
  }
}

function navigateAfterCitizenRequest(
  navigate: ReturnType<typeof useNavigate>,
  returnTo: string | null,
) {
  if (returnTo === 'whatsapp') {
    navigate('/whatsapp')
    return
  }
  if (returnTo === 'social') {
    navigate('/social')
    return
  }
  navigate('/requests/new?kind=citizen')
}


export function CreateRequestPage() {
  const { t, i18n } = useTranslation()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const weekendDueMin = useWeekendSlaDueDateMin()
  const rawKindParam = searchParams.get('kind')
  const kindParam = isRequestKind(rawKindParam) ? rawKindParam : null
  const selectedKind = kindParam
  // Onay öncesi bir talebi "verileri dolu" düzenleme modu (card 452).
  const editJobId = searchParams.get('editJobId')
  const socialMessageIdParam = searchParams.get('socialMessageId')
  const returnToParam = searchParams.get('returnTo')
  const [editPrefilled, setEditPrefilled] = useState(false)
  const [departments, setDepartments] = useState<Department[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null)
  const [confirmedKind, setConfirmedKind] = useState<RequestKind | null>(null)
  const [pendingFiles, setPendingFiles] = useState<File[]>([])
  const [fileError, setFileError] = useState<string | null>(null)
  const fileProgress = useLocalFileSelectProgress()
  const [activeDepartmentId, setActiveDepartmentId] = useState<string | null>(getActiveDepartmentId)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [fileInputKey, setFileInputKey] = useState(0)
  const filePickerOpenRef = useRef(false)
  const [internalForm, setInternalForm] = useState<InternalFormState>(EMPTY_INTERNAL_FORM)
  const [externalForm, setExternalForm] = useState<ExternalFormState>(EMPTY_EXTERNAL_FORM)
  const [citizenForm, setCitizenForm] = useState<CitizenFormState>(EMPTY_CITIZEN_FORM)

  // "Talep Oluştur"a basmadan mod seçimine (Geri) dönülünce girilen veriler temizlenir; tekrar
  // girildiğinde alanlar boş başlar. `kind` bir query param olduğundan seçim ekranına dönüşte bileşen
  // unmount olmaz ve state kalırdı; başka sayfaya gidildiğinde ise zaten unmount olup sıfırlanır.
  // Düzenleme (editJobId) ve sosyal mesajdan ön-doldurma akışları hariç tutulur (card #1411).
  useEffect(() => {
    if (selectedKind === null && !editJobId && !socialMessageIdParam) {
      setInternalForm(EMPTY_INTERNAL_FORM)
      setExternalForm(EMPTY_EXTERNAL_FORM)
      setCitizenForm(EMPTY_CITIZEN_FORM)
      setPendingFiles([])
      setFileError(null)
      setEditPrefilled(false)
    }
  }, [selectedKind, editJobId, socialMessageIdParam])

  const releaseCancelledFilePicker = useCallback(() => {
    if (!filePickerOpenRef.current) return
    filePickerOpenRef.current = false
    unlockDocumentPointers()
    setFileInputKey(key => key + 1)
  }, [])

  useEffect(() => {
    window.addEventListener('focus', releaseCancelledFilePicker)
    return () => window.removeEventListener('focus', releaseCancelledFilePicker)
  }, [releaseCancelledFilePicker])

  useEffect(() => muteNewRecordSoundWhileMounted(), [])

  const isSystemAdmin = user?.role === 'SystemAdmin' || (user?.additionalRoles ?? []).includes('SystemAdmin')
  const canCreateCitizenRequest = user?.role === 'Operator' || isSystemAdmin
  const canShowCitizenRequest = canCreateCitizenRequest && isModuleUsable('citizen')
  const districtId = useMunicipalityDistrictId()
  const neighborhoods = useMemo(() => getNeighborhoodsForDistrict(districtId), [districtId])

  const myDepartmentId = useMemo(() => {
    const me = users.find(item => item.userId === user?.userId)
    const homeDepartmentId = user?.departmentId || me?.departmentId || ''
    // Bayat/geçersiz aktif birim koruması: localStorage'daki aktif birim, kullanıcının gerçekten
    // ait olduğu (ana + ek birimler) ya da yönettiği bir birim değilse owner kabul etme; ana birime
    // düş. Aksi halde form, başka bir birim adına talep açar ve o birim hedef listesinden düşer.
    const accessibleDepartmentIds = new Set<string>()
    if (homeDepartmentId) accessibleDepartmentIds.add(homeDepartmentId)
    me?.departments?.forEach(department => accessibleDepartmentIds.add(department.departmentId))
    departments
      .filter(department => department.managerUserId === user?.userId)
      .forEach(department => accessibleDepartmentIds.add(department.departmentId))
    if (activeDepartmentId && accessibleDepartmentIds.has(activeDepartmentId)) {
      return activeDepartmentId
    }
    return homeDepartmentId
  }, [activeDepartmentId, user?.departmentId, user?.userId, users, departments])

  const ownerDepartmentOptions = useMemo(() => {
    if ((user?.role === 'Staff' || user?.role === 'Operator' || user?.role === 'CitizenRequestManager') && myDepartmentId) {
      return departments.filter(department => department.departmentId === myDepartmentId)
    }
    if (user?.role === 'Manager') {
      const managed = departments.filter(department => department.managerUserId === user.userId)
      return managed.length > 0 ? managed : departments
    }
    return departments
  }, [departments, myDepartmentId, user?.role, user?.userId])

  const targetDepartmentOptions = useMemo(() => {
    return departments.filter(department =>
      department.departmentId !== externalForm.ownerDepartmentId
      && !isPresidencyLevelDepartment(department))
  }, [departments, externalForm.ownerDepartmentId])

  // Vatandaş talebi operatörün kendi birimine de yönlendirilebilir (card #1090).
  const citizenTargetDepartmentOptions = useMemo(() => {
    return departments.filter(department => !isPresidencyLevelDepartment(department))
  }, [departments])

  // Birim İçi talepte "Görev Sahibi Kişi/Birim": yalnızca birim yöneticisi/sorumlusu,
  // kendisi dahil birimin tüm personellerini görev sahibi olarak seçebilir.
  const isManagerLike = user?.role === 'Manager' || user?.role === 'SystemAdmin'
  const canSetInternalProject = user?.role === 'Manager'
  // Üst Düzey Yönetici (Reporter) yalnızca birim dışı talep oluşturur; tip seçimi atlanır.
  const isReporter = user?.role === 'Reporter'
  const internalOwnerUserOptions = useMemo(() => {
    const deptId = internalForm.ownerDepartmentId || myDepartmentId
    if (!isManagerLike || !deptId) {
      return user ? [{ userId: user.userId, displayName: user.displayName }] : []
    }
    const inDepartment = users.filter(item =>
      item.isActive &&
      userWorksInDepartment(item, deptId))
    const options = inDepartment.map(item => ({ userId: item.userId, displayName: item.displayName }))
    if (user && !options.some(option => option.userId === user.userId)) {
      options.unshift({ userId: user.userId, displayName: user.displayName })
    }
    return options
  }, [internalForm.ownerDepartmentId, myDepartmentId, isManagerLike, users, user])

  const priorityOptions = useMemo(() => prioritySelectOptions(t), [t])
  const yesNoOptions = useMemo(() => yesNoSelectOptions(t), [t])
  const neighborhoodOptions = useMemo(() => stringListSelectOptions(neighborhoods), [neighborhoods])
  const targetDepartmentSelectOptions = useMemo(
    () => targetDepartmentOptions.map(department => ({ value: department.departmentId, label: department.name })),
    [targetDepartmentOptions],
  )
  const citizenTargetDepartmentSelectOptions = useMemo(
    () => citizenTargetDepartmentOptions.map(department => ({ value: department.departmentId, label: department.name })),
    [citizenTargetDepartmentOptions],
  )
  // Standart kullanıcıda "Birim Havuzu" yalnız placeholder değil, SEÇİLEBİLİR ilk seçenektir;
  // kendisini seçtikten sonra havuza geri dönebilmelidir (card #1350).
  const internalOwnerUserSelectOptions = useMemo(() => {
    const base = internalOwnerUserOptions.map(option => ({ value: option.userId, label: option.displayName }))
    if (!isManagerLike) {
      return [{ value: '', label: t('tasks.newRequest.departmentPool', 'Birim Havuzu') }, ...base]
    }
    return base
  }, [internalOwnerUserOptions, isManagerLike, t])


  // useMemo YOK: isModuleUsable() localStorage'dan senkron okur ve lisans verisi ilk
  // render'dan SONRA gelebilir (bkz. LicenseModuleSync) — memoize edilirse deps değişmediği
  // için stale kalır (#MHrIEwuE inceleme notu). Hesaplama ucuz, her render'da tazelenmesi sorun değil.
  const requestTypeOptions: { value: RequestKind; label: string }[] = []

  // Birim İçi/Dışı Talepler, Kurum İçi İş Takip modülüne özgü (#MHrIEwuE): yalnız Vatandaş
  // modülü lisanslıyken Talep Oluştur'da sadece "Vatandaş Çağrı Talebi" görünür.
  if (isModuleUsable('internal')) {
    requestTypeOptions.push({ value: 'internal' as const, label: t('requests.create.internalPluralTitle', 'Birim İçi Talepler') })
    requestTypeOptions.push({ value: 'external' as const, label: t('requests.create.externalPluralTitle', 'Birim Dışı Talepler') })
  }

  if (canShowCitizenRequest) {
    requestTypeOptions.push({ value: 'citizen' as const, label: t('requests.create.citizenCallTitle', 'Vatandaş Çağrı Talebi') })
  }

  const selectRequestKind = (kind: RequestKind) => {
    setError(null)
    // Geçmişe yeni kayıt ekleriz; böylece "Geri" butonu 1 önceki sayfa olan
    // talep tipi seçim ekranına (/requests/new) döner, Kontrol Paneli'ne değil.
    navigate(`/requests/new?kind=${kind}`)
  }

  useEffect(() => {
    const handler = () => setActiveDepartmentId(getActiveDepartmentId())
    window.addEventListener('activeDepartmentChanged', handler)
    return () => window.removeEventListener('activeDepartmentChanged', handler)
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    Promise.all([api.getDepartments(), api.getUsers().catch(() => [] as User[])])
      .then(([departmentList, userList]) => {
        if (cancelled) return
        setDepartments(departmentList)
        setUsers(userList)
      })
      .catch(err => {
        if (!cancelled) setError(err instanceof Error ? err.message : t('common.error'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [t])

  // Düzenleme modunda mevcut talep verilerini forma yükle (card 452).
  useEffect(() => {
    if (!editJobId || editPrefilled || selectedKind === 'citizen') return
    let cancelled = false
    api.getJobById(editJobId)
      .then(job => {
        if (cancelled || !job) return
        const targetIds = (job.departments ?? [])
          .filter(department => department.role === 'Target')
          .map(department => department.departmentId)
        const common = {
          title: job.title,
          description: job.description ?? '',
          priority: job.priority,
          dueDateUtc: job.dueDateUtc ?? '',
          isProject: job.isProject,
          ownerDepartmentId: job.ownerDepartmentId,
          neighborhood: job.neighborhood ?? '',
          street: job.street ?? '',
          streetNo: job.streetNo ?? '',
          openAddress: job.openAddress ?? '',
          coordinates: job.locationMapsUrl?.trim() || formatCoordinatePair(job.latitude, job.longitude),
        }
        if (job.requestType === 'ExternalUnit') {
          setExternalForm(current => ({
            ...current,
            ...common,
            startDateUtc: job.startDateUtc ?? '',
            targetDepartmentId: targetIds[0] ?? '',
          }))
        } else {
          setInternalForm(current => ({
            ...current,
            ...common,
            ownerUserIds: getRequestedOwnerUserIds(job.departments ?? [], job.tasks ?? []),
          }))
        }
        setEditPrefilled(true)
      })
      .catch(err => { if (!cancelled) setError(err instanceof Error ? err.message : t('common.error')) })
    return () => { cancelled = true }
  }, [editJobId, editPrefilled, selectedKind, t])

  const [editSocialMessageId, setEditSocialMessageId] = useState<string | null>(null)

  // Talep Etiketi bloğu: WhatsApp profilindeki salt-okunur değer + Etiketler + Etiket Ekle
  // bileşenlerinin klonu, aynı etiket verisiyle (card #1561). Konuşması olan vatandaşta seçim
  // profile anında kaydedilir; konuşma yoksa form üzerinde bilgilendirici olarak kalır.
  const canManageRequestTags = user?.role === 'Operator' || user?.role === 'SystemAdmin'
  const [requestTags, setRequestTags] = useState<RequestTag[]>([])
  const [citizenLabel, setCitizenLabel] = useState('')
  const [citizenConversationId, setCitizenConversationId] = useState<string | null>(null)

  const loadRequestTags = useCallback(async () => {
    try {
      setRequestTags(await api.getRequestTags())
    } catch {
      // sessizce yut: etiket dropdown'ı boş kalır, form etkilenmez
    }
  }, [])

  useEffect(() => {
    if (selectedKind !== 'citizen' || !canManageRequestTags) return
    void loadRequestTags()
  }, [selectedKind, canManageRequestTags, loadRequestTags])

  // Sayfa/link/geri değişince Etiketler default (#r463); edit/social prefill sonra dolar.
  useEffect(() => {
    if (editJobId || socialMessageIdParam) return
    setCitizenLabel('')
  }, [location.key, editJobId, socialMessageIdParam, selectedKind])

  const handleCitizenLabelSelect = useCallback((label: string) => {
    // Talep etiketi mesaj kategorisinde kalır; kayıtlı WA profilini talep formu yazmaz.
    setCitizenLabel(label)
  }, [])

  useEffect(() => {
    if (!editJobId || editPrefilled || selectedKind !== 'citizen') return
    let cancelled = false
    api.getJobById(editJobId)
      .then(async job => {
        if (cancelled || !job?.sourceRefId) return
        const message = await api.getSocialMessageById(job.sourceRefId)
        if (cancelled || !message) return
        const targetIds = (job.departments ?? [])
          .filter(department => department.role === 'Target')
          .map(department => department.departmentId)
        setEditSocialMessageId(message.socialMessageId)
        setCitizenConversationId(message.citizenConversationId ?? null)
        setCitizenLabel(message.category ?? '')
        if (message.citizenConversationId && !message.category) {
          void api.getCitizenConversationDetail(message.citizenConversationId)
            .then(detail => { if (!cancelled) setCitizenLabel(detail.label ?? '') })
            .catch(() => {})
        }
        const parsedPhone = splitCitizenPhone(job.citizenPhone)
        setCitizenForm({
          channel: message.channel,
          citizenHandle: job.citizenName ?? message.citizenHandle,
          citizenPhone: parsedPhone.national,
          phoneCountryIso: parsedPhone.iso,
          content: message.content ?? job.description ?? '',
          category: message.category ?? '',
          latitude: message.latitude != null ? String(message.latitude) : '',
          longitude: message.longitude != null ? String(message.longitude) : '',
          title: job.title,
          targetDepartmentId: targetIds[0] ?? '',
          priority: job.priority,
          isProject: job.isProject,
          startDateUtc: job.startDateUtc ?? '',
          dueDateUtc: job.dueDateUtc ?? '',
          neighborhood: job.neighborhood ?? '',
          street: job.street ?? '',
          streetNo: job.streetNo ?? '',
          openAddress: job.openAddress ?? '',
          coordinates: job.locationMapsUrl?.trim()
            || formatCoordinatePair(job.latitude ?? message.latitude, job.longitude ?? message.longitude),
          citizenNeighborhood: '',
          citizenStreet: '',
          citizenStreetNo: '',
          citizenOpenAddress: '',
        })
        if (message.citizenConversationId) {
          const conversation = await api.getCitizenConversationDetail(message.citizenConversationId)
          if (!cancelled && conversation) {
            setCitizenForm(current => ({
              ...current,
              citizenNeighborhood: conversation.neighborhood ?? '',
              citizenStreet: conversation.street ?? '',
              citizenStreetNo: conversation.streetNo ?? '',
              citizenOpenAddress: conversation.openAddress ?? '',
            }))
          }
        }
        setEditPrefilled(true)
      })
      .catch(err => { if (!cancelled) setError(err instanceof Error ? err.message : t('common.error')) })
    return () => { cancelled = true }
  }, [editJobId, editPrefilled, selectedKind, t])

  useEffect(() => {
    if (!socialMessageIdParam || editPrefilled || selectedKind !== 'citizen' || editJobId) return
    let cancelled = false
    void api.getSocialMessageById(socialMessageIdParam)
      .then(message => {
        if (cancelled || !message) return
        setEditSocialMessageId(message.socialMessageId)
        setCitizenConversationId(message.citizenConversationId ?? null)
        setCitizenLabel(message.category ?? '')
        if (message.citizenConversationId && !message.category) {
          void api.getCitizenConversationDetail(message.citizenConversationId)
            .then(detail => { if (!cancelled) setCitizenLabel(detail.label ?? '') })
            .catch(() => {})
        }
        const mobile = mobileRequestFields(message.channel, message.content ?? '')
        setCitizenForm({
          ...EMPTY_CITIZEN_FORM,
          channel: message.channel,
          citizenHandle: message.citizenHandle,
          content: mobile?.content ?? toRichTextContent(message.content ?? ''),
          title: mobile?.title ?? (message.category?.trim() || message.citizenHandle),
          openAddress: mobile?.openAddress ?? '',
          coordinates: resolveCitizenRequestCoordinatesField(message),
        })
        setEditPrefilled(true)
      })
      .catch(err => { if (!cancelled) setError(err instanceof Error ? err.message : t('common.error')) })
    return () => { cancelled = true }
  }, [editJobId, editPrefilled, selectedKind, socialMessageIdParam, t])

  useEffect(() => {
    if (editJobId) return // düzenleme modunda sahip birim talepten gelir; varsayılanla ezme.
    if (!selectedKind) return
    const firstDepartmentId = myDepartmentId || ownerDepartmentOptions[0]?.departmentId
    if (firstDepartmentId && externalForm.ownerDepartmentId !== firstDepartmentId) {
      setExternalForm(current => ({ ...current, ownerDepartmentId: firstDepartmentId }))
    }
  }, [externalForm.ownerDepartmentId, myDepartmentId, ownerDepartmentOptions, selectedKind, editJobId])

  useEffect(() => {
    if (editJobId) return
    if (selectedKind !== 'internal') return
    const defaultDeptId = myDepartmentId || ownerDepartmentOptions[0]?.departmentId
    if (defaultDeptId && !internalForm.ownerDepartmentId) {
      setInternalForm(current => ({ ...current, ownerDepartmentId: defaultDeptId }))
    }
  }, [selectedKind, internalForm.ownerDepartmentId, ownerDepartmentOptions, myDepartmentId, editJobId])

  useEffect(() => {
    const canUseCitizenOnlyCreate = (user?.role === 'Operator' || isSystemAdmin) && isModuleUsable('citizen')
    if (!isModuleUsable('internal') && !canUseCitizenOnlyCreate) {
      navigate(getDefaultLandingPath(user), { replace: true })
      return
    }
    if (!isModuleUsable('internal') && (kindParam === 'internal' || kindParam === 'external')) {
      navigate(canShowCitizenRequest ? '/requests/new?kind=citizen' : getDefaultLandingPath(user), { replace: true })
      return
    }
    if ((rawKindParam && !kindParam) || (kindParam === 'citizen' && !canShowCitizenRequest)) {
      navigate('/requests/new', { replace: true })
    }
  }, [canShowCitizenRequest, isSystemAdmin, kindParam, navigate, rawKindParam, user])

  // Üst Düzey Yönetici "Talep Oluştur"a tıkladığında doğrudan Birim Dışı formu açılır.
  useEffect(() => {
    if (isReporter && !selectedKind && isModuleUsable('internal')) {
      navigate('/requests/new?kind=external', { replace: true })
    }
  }, [isReporter, selectedKind, navigate])

  // Operator veya Sistem Yöneticisi + yalnız vatandaş lisansı: doğrudan Vatandaş Çağrı Talebi (#2376, #4202).
  useEffect(() => {
    if ((user?.role === 'Operator' || isSystemAdmin) && !selectedKind && !isModuleUsable('internal') && canShowCitizenRequest) {
      navigate('/requests/new?kind=citizen', { replace: true })
    }
  }, [user?.role, isSystemAdmin, selectedKind, canShowCitizenRequest, navigate])


  const addPickedFiles = (incoming: File[]) => {
    setFileError(null)
    let accepted = false
    setPendingFiles(prev => {
      const err = validatePendingBatch(prev, incoming)
      if (err) { setFileError(err); return prev }
      setFileError(null)
      accepted = true
      return [...prev, ...incoming]
    })
    if (accepted) fileProgress.holdAtZero()
    else fileProgress.stop()
  }

  const renderPhotoUpload = (className?: string) => (
    <div className={['job-field', className].filter(Boolean).join(' ')}>
      <span className="job-field-label">{t('attachments.label', 'Dosya / Görsel Ekle (isteğe bağlı)')}</span>
      <div className="grid gap-3 lg:grid-cols-2 lg:items-stretch">
        <div
          className={`request-photo-dropzone relative flex min-h-[3.25rem] flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed px-4 py-1.5 text-center text-sm transition-colors ${saving ? 'pointer-events-none opacity-50' : 'border-slate-200 bg-slate-50 hover:border-slate-300'}`}
          onDragOver={event => event.preventDefault()}
            onDrop={event => {
            event.preventDefault()
            if (saving) return
            setFileError(null)
            const incoming = Array.from(event.dataTransfer.files)
            let accepted = false
            setPendingFiles(prev => {
              const err = validatePendingBatch(prev, incoming)
              if (err) { setFileError(err); return prev }
              setFileError(null)
              accepted = true
              return [...prev, ...incoming]
            })
            if (accepted) fileProgress.holdAtZero()
            else fileProgress.stop()
          }}
        >
          <Paperclip className="mb-1 size-4 text-slate-400" />
          <span className="font-semibold text-slate-700">{t('attachments.dragHint', 'Dosyayı buraya sürükleyin veya tıklayın')}</span>
          <span className="mt-0.5 text-xs text-slate-400">{t('attachments.uploadHint', 'JPG, PNG, PDF, Office — toplam max 5 MB')}</span>
          <input
            key={fileInputKey}
            id="create-request-file-input"
            ref={node => {
              fileInputRef.current = node
              if (node) node.oncancel = releaseCancelledFilePicker
            }}
            type="file"
            accept={ATTACHMENT_FILE_ACCEPT}
            multiple
            className="absolute inset-0 z-10 cursor-pointer opacity-0"
            disabled={saving}
            onClick={event => {
              // Engellemeyen seçici (#3985 r3): klasik diyalog ağ dışında sayfayı 5-10 sn kilitliyor.
              if (supportsAttachmentFilePicker()) {
                event.preventDefault()
                void pickAttachmentFiles().then(picked => {
                  if (picked.length > 0) addPickedFiles(picked)
                })
                return
              }
              filePickerOpenRef.current = true
              if (fileInputRef.current) fileInputRef.current.value = ''
            }}
            onChange={event => {
              filePickerOpenRef.current = false
              addPickedFiles(Array.from(event.target.files ?? []))
              setFileInputKey(key => key + 1)
            }}
          />
        </div>
        <div className="request-pending-files-panel flex h-full min-h-[5rem] flex-col rounded-2xl border border-slate-200 bg-white px-3 py-1.5">
          {pendingFiles.length === 0 ? (
            <p className="text-sm text-slate-500">{t('attachments.pendingEmpty', 'Henüz dosya seçilmedi.')}</p>
          ) : (
            <ul className="space-y-1">
              {pendingFiles.map((file, idx) => {
                const Icon = pendingFileIcon(file.name)
                const displayName = lowercaseFileExtension(file.name)
                const dot = displayName.lastIndexOf('.')
                const baseName = dot > 0 ? displayName.slice(0, dot) : displayName
                const extension = dot > 0 ? displayName.slice(dot) : ''
                return (
                <li key={`${file.name}-${idx}`} className="flex min-w-0 items-start gap-2">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border border-emerald-100 bg-emerald-50 text-emerald-700">
                    <Icon className="size-3" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 break-words text-[13px] font-medium leading-snug text-slate-900">
                    {baseName}
                    {extension ? <span className="text-[13px] font-medium text-slate-900">{extension}</span> : null}
                  </span>
                  <button
                    type="button"
                    className="shrink-0 text-xs font-medium text-red-500 hover:text-red-600"
                    onClick={() => {
                      setPendingFiles(prev => {
                        const next = prev.filter((_, i) => i !== idx)
                        if (next.length === 0) {
                          fileProgress.stop()
                        }
                        return next
                      })
                    }}
                  >
                    {t('common.delete', 'Sil')}
                  </button>
                </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
      {fileProgress.visible ? (
        <AttachmentUploadProgressBar progress={fileProgress.progress} className="mt-2" />
      ) : null}
      {fileError && <div className="mt-1 text-xs text-red-500">{fileError}</div>}
    </div>
  )

  const uploadPendingFiles = async (jobId: string) => {
    if (pendingFiles.length === 0) return

    fileProgress.report(0)

    try {
      for (const [index, file] of pendingFiles.entries()) {
        await api.uploadJobAttachment(jobId, file, percent => {
          const overallProgress = Math.round(((index + percent / 100) / pendingFiles.length) * 100)
          fileProgress.report(overallProgress)
        })
      }
    } finally {
      fileProgress.report(100)
      await new Promise(resolve => window.setTimeout(resolve, 320))
      fileProgress.stop()
    }
  }

  const renderAddressFields = (
    form: { neighborhood: string; street: string; streetNo: string; openAddress: string; coordinates?: string },
    setField: (field: 'neighborhood' | 'street' | 'streetNo' | 'openAddress' | 'coordinates', value: string) => void,
    options?: {
      sectionTitle?: string
      sectionTitleClassName?: string
      includePhotoUpload?: boolean
      compactPlaceholders?: boolean
      smallerPlaceholders?: boolean
      largerPlaceholders?: boolean
      menuClassName?: string
      menuScrollClassName?: string
      showCoordinates?: boolean
      coordinatesBelowNeighborhood?: boolean
      streetRowClassName?: string
      neighborhoodStreetRowClass?: string
      streetNoColumnClassName?: string
    },
  ) => {
    const hasNeighborhood = form.neighborhood.trim().length > 0
    const sectionTitle = options?.sectionTitle ?? t('address.sectionTitle', 'Adres Bilgisi (İsteğe Bağlı)')
    const includePhotoUpload = options?.includePhotoUpload ?? true
    const showCoordinates = options?.showCoordinates ?? true
    const coordinatesBelowNeighborhood = options?.coordinatesBelowNeighborhood ?? false
    const inlineCoordinates = showCoordinates && !coordinatesBelowNeighborhood
    const streetRowClassName = options?.streetRowClassName
      ?? 'address-street-no-row citizen-call-address-street-row grid grid-cols-[minmax(0,1.6fr)_7.5rem] gap-2 w-full'
    const neighborhoodStreetRowClass = options?.neighborhoodStreetRowClass
      ?? (inlineCoordinates ? 'md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]' : 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]')
    const compactPlaceholderClass = options?.compactPlaceholders ? 'placeholder:text-[0.72rem]' : ''
    const smallerPlaceholderClass = options?.smallerPlaceholders ? 'placeholder:text-[0.82rem]' : ''
    const largerPlaceholderClass = options?.largerPlaceholders ? 'placeholder:text-[0.92rem]' : ''

    return (
    <div className="job-field">
      <span className={`job-field-label${options?.sectionTitleClassName ? ` ${options.sectionTitleClassName}` : ''}`}>{sectionTitle}</span>
      <div className="grid gap-2">
        <div className={`grid gap-2 ${neighborhoodStreetRowClass}`}>
          <div className="grid gap-1">
            <span className="text-sm font-semibold text-slate-500">
              {t('address.neighborhoodLabel', 'Mahalle')}
              {hasNeighborhood ? <span className="text-red-500"> *</span> : null}
            </span>
            <SingleSelectDropdown
              searchable
              clearable
              options={neighborhoodOptions}
              value={form.neighborhood}
              onChange={neighborhood => {
                setField('neighborhood', neighborhood)
                setField('street', '')
                setField('streetNo', '')
                if (!neighborhood) {
                  setField('openAddress', '')
                }
              }}
              placeholder={t('address.neighborhoodPlaceholder', 'Mahalle seçin')}
              triggerClassName="citizen-call-neighborhood-trigger"
              menuClassName={options?.menuClassName}
              menuScrollClassName={options?.menuScrollClassName}
            />
          </div>
          <CbsStreetNoDropdowns
            neighborhood={form.neighborhood}
            street={form.street}
            streetNo={form.streetNo}
            required={hasNeighborhood}
            coordinates={inlineCoordinates ? (form.coordinates ?? '') : undefined}
            onCoordinatesChange={inlineCoordinates ? value => setField('coordinates', value) : undefined}
            className={streetRowClassName}
            streetNoColumnClassName={options?.streetNoColumnClassName}
            onStreetChange={street => setField('street', street)}
            onStreetNoChange={streetNo => setField('streetNo', streetNo)}
            menuClassName={options?.menuClassName}
            menuScrollClassName={options?.menuScrollClassName}
          />
        </div>
        {showCoordinates && coordinatesBelowNeighborhood ? (
          <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <AddressCoordinatesField
              value={form.coordinates ?? ''}
              onChange={value => setField('coordinates', value)}
            />
          </div>
        ) : null}
        <div className="grid gap-2">
          <label className="grid gap-1 min-h-0">
            <span className="text-sm font-semibold text-slate-500">
              {t('address.openAddressLabel', 'Açık Adres')}
              {hasNeighborhood ? (
                <span className="ml-1 text-xs font-normal text-slate-400">{t('address.openAddressMaxHint', '(max 400 karakter)')}</span>
              ) : null}
            </span>
            <textarea
              className={`field-textarea address-open-textarea min-h-[5.5rem] resize-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 ${compactPlaceholderClass} ${smallerPlaceholderClass} ${largerPlaceholderClass}`}
              placeholder={t('address.openAddressPlaceholder', 'Mevki, daire, kat bilgisi giriniz...')}
              maxLength={ADDRESS_OPEN_ADDRESS_MAX_LENGTH}
              value={form.openAddress}
              onChange={e => setField('openAddress', e.target.value)}
              onBlur={() => setField('openAddress', normalizeTitleCaseField(form.openAddress) ?? '')}
              disabled={!hasNeighborhood}
            />
          </label>
          {includePhotoUpload ? renderPhotoUpload('min-h-0') : null}
        </div>
      </div>
    </div>
    )
  }

  const handleCreateInternal = async (event: React.FormEvent) => {
    event.preventDefault()
    const effectiveOwnerDeptId = (user?.role === 'Staff' || user?.role === 'Operator' || user?.role === 'CitizenRequestManager')
      ? myDepartmentId
      : (internalForm.ownerDepartmentId || myDepartmentId)
    if (!effectiveOwnerDeptId) {
      setError(t('tasks.newRequest.noDepartment', 'Departman bilgisi bulunamadı.'))
      return
    }
    if (!hasRichTextContent(internalForm.description)) {
      setError(t('tasks.newRequest.descriptionRequired', 'Açıklama gereklidir.'))
      return
    }
    if (internalForm.neighborhood.trim() && !internalForm.street.trim()) {
      setError(t('address.streetRequired', 'Mahalle seçildiğinde Cadde / Sokak zorunludur.'))
      return
    }
    if (internalForm.neighborhood.trim() && !internalForm.streetNo.trim()) {
      setError(t('address.streetNoRequired', 'Mahalle seçildiğinde No zorunludur.'))
      return
    }
    // Yönetici/sorumlu için personel seçimi zorunludur (tek kişi).
    if (isManagerLike && internalForm.ownerUserIds.filter(id => id.trim() !== '').length === 0) {
      setError(t('tasks.newRequest.ownerUserRequired', 'Lütfen bir personel seçiniz.'))
      return
    }
    if (confirmedKind !== 'internal') {
      setConfirmDialog({
        title: editJobId ? 'Birim İçi Talep Güncelle' : 'Birim İçi Talep Oluştur',
        message: editJobId ? 'Bu talebi güncellemek istediğinize emin misiniz?' : 'Bu talebi oluşturmak istediğinize emin misiniz?',
        titleCompact: true,
        titleDivider: true,
        confirmLabel: editJobId ? 'Güncelle' : 'Talep Oluştur', cancelLabel: 'İptal', variant: 'success',
        onConfirm: () => {
          setConfirmedKind('internal')
          window.setTimeout(() => (document.getElementById('internal-request-form') as HTMLFormElement | null)?.requestSubmit(), 0)
        },
      })
      return
    }

    setSaving(true)
    setError(null)
    try {
      const internalCoords = await coordinatesFromForm(
        internalForm.coordinates,
        internalForm.neighborhood,
        internalForm.street,
      )
      const mapsAddress = await enrichEmptyAddressFromMapsLink({
        neighborhood: internalForm.neighborhood,
        street: internalForm.street,
        streetNo: internalForm.streetNo,
        coordinates: internalForm.coordinates,
        districtId,
      })
      const internalTitle = ensureLeadingCapitalTr(internalForm.title.trim())
      const internalDescription = ensureLeadingCapitalRichText(internalForm.description.trim())
      if (editJobId) {
        await api.updateJob(editJobId, {
          title: internalTitle,
          description: internalDescription,
          priority: internalForm.priority,
          startDateUtc: null,
          dueDateUtc: toApiDueDateTime(internalForm.dueDateUtc),
          isProject: canSetInternalProject ? internalForm.isProject : undefined,
          neighborhood: mapsAddress.neighborhood || '',
          street: normalizeTitleCaseField(mapsAddress.street) ?? '',
          streetNo: mapsAddress.streetNo.trim() || null,
          openAddress: normalizeTitleCaseField(internalForm.openAddress) ?? '',
          latitude: mapsAddress.latitude ?? internalCoords.latitude ?? null,
          longitude: mapsAddress.longitude ?? internalCoords.longitude ?? null,
          locationMapsUrl: originalGoogleMapsUrl(internalForm.coordinates),
        })
        await uploadPendingFiles(editJobId)
        suppressNewRecordSound()
        invalidateJobs(queryClient, editJobId)
        navigate('/my-requests')
        return
      }
      const projectOwnerId = canSetInternalProject && internalForm.isProject ? user?.userId : undefined
      const selectedOwnerUserIds = projectOwnerId
        ? [projectOwnerId]
        : internalForm.ownerUserIds.filter(id => id.trim() !== '')
      const job = await api.createJob({
        title: internalTitle,
        description: internalDescription,
        ownerDepartmentId: effectiveOwnerDeptId,
        ownerUserIds: selectedOwnerUserIds,
        priority: internalForm.priority,
        requestType: 'InternalUnit',
        isProject: Boolean(projectOwnerId),
        dueDateUtc: toApiDueDateTime(internalForm.dueDateUtc),
        sourceType: 'InternalRequest',
        neighborhood: mapsAddress.neighborhood || null,
        street: normalizeTitleCaseField(mapsAddress.street),
        streetNo: mapsAddress.streetNo.trim() || null,
        openAddress: normalizeTitleCaseField(internalForm.openAddress),
        latitude: mapsAddress.latitude ?? internalCoords.latitude,
        longitude: mapsAddress.longitude ?? internalCoords.longitude,
        locationMapsUrl: originalGoogleMapsUrl(internalForm.coordinates),
      })
      await uploadPendingFiles(job.jobId)
      suppressNewRecordSound()
      invalidateJobs(queryClient, job.jobId)
      setInternalForm(EMPTY_INTERNAL_FORM)
      setPendingFiles([])
      emitPageToast(t('requests.create.successToast', 'Talep başarıyla oluşturuldu.'))
      navigate('/requests/new')
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setSaving(false)
      setConfirmedKind(null)
    }
  }

  const handleCreateExternal = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!externalForm.ownerDepartmentId) return
    if (!externalForm.targetDepartmentId) {
      setError(t('requests.create.targetDepartmentRequired', 'Talebin gideceği birim seçilmelidir.'))
      return
    }
    if (!hasRichTextContent(externalForm.description)) {
      setError(t('tasks.newRequest.descriptionRequired', 'Açıklama gereklidir.'))
      return
    }
    if (externalForm.neighborhood.trim() && !externalForm.street.trim()) {
      setError(t('address.streetRequired', 'Mahalle seçildiğinde Cadde / Sokak zorunludur.'))
      return
    }
    if (externalForm.neighborhood.trim() && !externalForm.streetNo.trim()) {
      setError(t('address.streetNoRequired', 'Mahalle seçildiğinde No zorunludur.'))
      return
    }
    if (confirmedKind !== 'external') {
      setConfirmDialog({
        title: editJobId ? 'Birim Dışı Talep Güncelle' : 'Birim Dışı Talep Oluştur',
        message: editJobId ? 'Bu talebi güncellemek istediğinize emin misiniz?' : 'Bu talebi oluşturmak istediğinize emin misiniz?',
        titleCompact: true,
        titleDivider: true,
        confirmLabel: editJobId ? 'Güncelle' : 'Talep Oluştur', cancelLabel: 'İptal', variant: 'success',
        onConfirm: () => {
          setConfirmedKind('external')
          window.setTimeout(() => (document.getElementById('external-request-form') as HTMLFormElement | null)?.requestSubmit(), 0)
        },
      })
      return
    }

    setSaving(true)
    setError(null)
    try {
      const externalCoords = await coordinatesFromForm(
        externalForm.coordinates,
        externalForm.neighborhood,
        externalForm.street,
      )
      const mapsAddress = await enrichEmptyAddressFromMapsLink({
        neighborhood: externalForm.neighborhood,
        street: externalForm.street,
        streetNo: externalForm.streetNo,
        coordinates: externalForm.coordinates,
        districtId,
      })
      const targetDepartmentIds = [externalForm.targetDepartmentId]
      // Talep başlığı / açıklama: yalnız ilk harf büyük (#6a6f496e) — title-case değil.
      const externalTitle = ensureLeadingCapitalTr(externalForm.title.trim())
      const externalDescription = ensureLeadingCapitalRichText(externalForm.description.trim())
      if (editJobId) {
        await api.updateJob(editJobId, {
          title: externalTitle,
          description: externalDescription,
          priority: externalForm.priority,
          startDateUtc: toApiDateTime(externalForm.startDateUtc),
          dueDateUtc: toApiDueDateTime(externalForm.dueDateUtc),
          isProject: isReporter && externalForm.isProject,
          neighborhood: normalizeTitleCaseField(mapsAddress.neighborhood) ?? '',
          street: normalizeTitleCaseField(mapsAddress.street) ?? '',
          streetNo: mapsAddress.streetNo.trim() || null,
          openAddress: normalizeTitleCaseField(externalForm.openAddress) ?? '',
          latitude: mapsAddress.latitude ?? externalCoords.latitude ?? null,
          longitude: mapsAddress.longitude ?? externalCoords.longitude ?? null,
          locationMapsUrl: originalGoogleMapsUrl(externalForm.coordinates),
          targetDepartmentIds,
        })
        await uploadPendingFiles(editJobId)
        suppressNewRecordSound()
        invalidateJobs(queryClient, editJobId)
        navigate('/my-requests')
        return
      }
      const job = await api.createJob({
        title: externalTitle,
        description: externalDescription,
        ownerDepartmentId: externalForm.ownerDepartmentId,
        ownerUserIds: [],
        priority: externalForm.priority,
        requestType: 'ExternalUnit',
        isProject: isReporter && externalForm.isProject,
        startDateUtc: toApiDateTime(externalForm.startDateUtc),
        dueDateUtc: toApiDueDateTime(externalForm.dueDateUtc),
        targetDepartmentIds,
        sourceType: 'Manual',
        neighborhood: normalizeTitleCaseField(mapsAddress.neighborhood),
        street: normalizeTitleCaseField(mapsAddress.street),
        streetNo: mapsAddress.streetNo.trim() || null,
        openAddress: normalizeTitleCaseField(externalForm.openAddress),
        latitude: mapsAddress.latitude ?? externalCoords.latitude,
        longitude: mapsAddress.longitude ?? externalCoords.longitude,
        locationMapsUrl: originalGoogleMapsUrl(externalForm.coordinates),
      })
      await uploadPendingFiles(job.jobId)
      suppressNewRecordSound()
      invalidateJobs(queryClient, job.jobId)
      setExternalForm(EMPTY_EXTERNAL_FORM)
      setPendingFiles([])
      emitPageToast(t('requests.create.successToast', 'Talep başarıyla oluşturuldu.'))
      navigate(isReporter ? '/my-requests?view=pending' : '/requests/new')
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setSaving(false)
      setConfirmedKind(null)
    }
  }

  const handleCreateCitizen = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!myDepartmentId) {
      setError(t('tasks.newRequest.noDepartment', 'Departman bilgisi bulunamadı.'))
      return
    }
    if (!citizenForm.targetDepartmentId) {
      setError(t('requests.create.targetDepartmentRequired', 'Talebin gideceği birim seçilmelidir.'))
      return
    }
    if (!hasRichTextContent(citizenForm.content)) {
      setError(t('settings.citizen.contentRequired', 'Açıklama gereklidir.'))
      return
    }
    if (!citizenForm.citizenHandle.trim()) {
      setError(t('settings.citizen.citizenHandleRequired', 'Vatandaş / Gönderen gereklidir.'))
      return
    }
    const phoneCountry = getCountryCallingCode(citizenForm.phoneCountryIso)
    const countryName = i18n.language.toLocaleLowerCase('tr').startsWith('tr') ? phoneCountry.nameTr : phoneCountry.nameEn
    const phoneValidation = validateCitizenPhoneInput(citizenForm.phoneCountryIso, citizenForm.citizenPhone, countryName)
    if (!phoneValidation.ok) {
      setError(t(phoneValidation.error.errorKey, {
        defaultValue: phoneValidation.error.errorDefault,
        ...phoneValidation.error.errorParams,
      }))
      return
    }
    const trimmedPhone = phoneValidation.stored
    if (citizenForm.neighborhood.trim() && !citizenForm.street.trim()) {
      setError(t('address.streetRequired', 'Mahalle seçildiğinde Cadde / Sokak zorunludur.'))
      return
    }
    if (citizenForm.neighborhood.trim() && !citizenForm.streetNo.trim()) {
      setError(t('address.streetNoRequired', 'Mahalle seçildiğinde No zorunludur.'))
      return
    }
    if (citizenForm.citizenNeighborhood.trim() && !citizenForm.citizenStreet.trim()) {
      setError(t('address.streetRequired', 'Mahalle seçildiğinde Cadde / Sokak zorunludur.'))
      return
    }
    if (citizenForm.citizenNeighborhood.trim() && !citizenForm.citizenStreetNo.trim()) {
      setError(t('address.streetNoRequired', 'Mahalle seçildiğinde No zorunludur.'))
      return
    }
    if (confirmedKind !== 'citizen') {
      const linkedSocialMessageId = editSocialMessageId ?? socialMessageIdParam
      const phoneDisplay = formatCitizenPhoneDisplay(trimmedPhone) || citizenForm.citizenPhone.trim() || '—'
      setConfirmDialog({
        title: editJobId && linkedSocialMessageId ? 'Vatandaş Çağrı Talebi Güncelle' : 'Vatandaş Çağrı Talebi Oluştur',
        message: editJobId && linkedSocialMessageId
          ? 'Bu talebi güncellemek istediğinize emin misiniz?'
          : (
            <span className="block space-y-2 font-medium">
              <span className="block text-slate-900">Bu talebi oluşturmak istediğinize emin misiniz?</span>
              <span className="block text-rose-600">
                {`"${phoneDisplay}" numarasına, talebin işleme alındığına dair otomatik SMS gönderilecektir.`}
              </span>
            </span>
          ),
        titleCompact: true,
        titleDivider: true,
        confirmLabel: editJobId && linkedSocialMessageId ? 'Güncelle' : 'Talep Oluştur',
        cancelLabel: 'İptal',
        variant: 'success',
        onConfirm: () => {
          setConfirmedKind('citizen')
          window.setTimeout(() => (document.getElementById('citizen-request-form') as HTMLFormElement | null)?.requestSubmit(), 0)
        },
      })
      return
    }

    setSaving(true)
    setError(null)
    const trimmedName = citizenForm.citizenHandle.trim()
    // Başlık / ad / açıklama: yalnız ilk harf büyük (#6a6f496e).
    // SocialMessage.CitizenHandle ham haliyle korunur (card #1547).
    const normalizedCitizenName = normalizeTitleCaseField(trimmedName) ?? trimmedName
    const citizenTitle = ensureLeadingCapitalTr(citizenForm.title.trim()) || normalizedCitizenName
    const citizenDescription = ensureLeadingCapitalRichText(citizenForm.content.trim())
    const linkedSocialMessageId = editSocialMessageId ?? socialMessageIdParam
    try {
      const citizenCoords = await coordinatesFromForm(
        citizenForm.coordinates,
        citizenForm.neighborhood,
        citizenForm.street,
      )
      const mapsAddress = await enrichEmptyAddressFromMapsLink({
        neighborhood: citizenForm.neighborhood,
        street: citizenForm.street,
        streetNo: citizenForm.streetNo,
        coordinates: citizenForm.coordinates,
        districtId,
      })
      if (editJobId && linkedSocialMessageId) {
        await api.updateJob(editJobId, {
          title: citizenTitle,
          description: citizenDescription,
          priority: citizenForm.priority,
          startDateUtc: toApiDateTime(citizenForm.startDateUtc),
          dueDateUtc: toApiDueDateTime(citizenForm.dueDateUtc),
          isProject: false,
          citizenName: normalizedCitizenName,
          citizenPhone: trimmedPhone,
          neighborhood: mapsAddress.neighborhood || null,
          street: normalizeTitleCaseField(mapsAddress.street),
          streetNo: mapsAddress.streetNo.trim() || null,
          openAddress: normalizeTitleCaseField(citizenForm.openAddress),
          latitude: mapsAddress.latitude ?? citizenCoords.latitude ?? null,
          longitude: mapsAddress.longitude ?? citizenCoords.longitude ?? null,
          locationMapsUrl: originalGoogleMapsUrl(citizenForm.coordinates),
          targetDepartmentIds: [citizenForm.targetDepartmentId],
        })
        const existingForEdit = await api.getSocialMessageById(linkedSocialMessageId)
        await api.updateSocialMessage(linkedSocialMessageId, {
          channel: existingForEdit?.channel === 'WhatsApp' ? 'WhatsApp' : citizenForm.channel,
          citizenHandle: trimmedName,
          content: citizenDescription,
          category: citizenLabel.trim() || undefined,
          latitude: mapsAddress.latitude ?? citizenCoords.latitude,
          longitude: mapsAddress.longitude ?? citizenCoords.longitude,
        })
        await uploadPendingFiles(editJobId)
        suppressNewRecordSound()
        invalidateSocialMessages(queryClient, linkedSocialMessageId)
        invalidateJobs(queryClient, editJobId)
        setCitizenForm(EMPTY_CITIZEN_FORM)
        setEditSocialMessageId(null)
        setCitizenLabel('')
        setCitizenConversationId(null)
        navigateAfterCitizenRequest(navigate, returnToParam)
        return
      }

      const convertPayload = {
        title: citizenTitle,
        description: citizenDescription,
        ownerDepartmentId: myDepartmentId,
        priority: citizenForm.priority,
        requestType: 'ExternalUnit' as const,
        targetDepartmentIds: [citizenForm.targetDepartmentId],
        isProject: false,
        startDateUtc: toApiDateTime(citizenForm.startDateUtc),
        dueDateUtc: toApiDueDateTime(citizenForm.dueDateUtc),
        neighborhood: mapsAddress.neighborhood || null,
        street: normalizeTitleCaseField(mapsAddress.street),
        streetNo: mapsAddress.streetNo.trim() || null,
        openAddress: normalizeTitleCaseField(citizenForm.openAddress),
        latitude: mapsAddress.latitude ?? citizenCoords.latitude ?? null,
        longitude: mapsAddress.longitude ?? citizenCoords.longitude ?? null,
        locationMapsUrl: originalGoogleMapsUrl(citizenForm.coordinates),
        citizenName: normalizedCitizenName,
        citizenPhone: trimmedPhone,
      }

      if (linkedSocialMessageId) {
        const existingLinked = await api.getSocialMessageById(linkedSocialMessageId)
        // WhatsApp thread veya zaten VT olmuş mesaj çağrı formunda Phone'a çevrilmez —
        // ayrı çağrı SocialMessage + Job açılır.
        const mustCreateSeparatePhone = existingLinked?.channel === 'WhatsApp' || Boolean(existingLinked?.jobId)
        if (mustCreateSeparatePhone) {
          const socialMessageId = await api.createSocialMessage({
            channel: 'Phone',
            citizenHandle: trimmedName,
            content: citizenDescription,
            category: citizenLabel.trim() || undefined,
            latitude: mapsAddress.latitude ?? citizenCoords.latitude,
            longitude: mapsAddress.longitude ?? citizenCoords.longitude,
            citizenConversationId: existingLinked?.citizenConversationId ?? citizenConversationId ?? undefined,
          })
          const job = await api.convertSocialMessageToJob(socialMessageId, convertPayload)
          await uploadPendingFiles(job.jobId)
          invalidateSocialMessages(queryClient, socialMessageId)
        } else {
          await api.updateSocialMessage(linkedSocialMessageId, {
            channel: citizenForm.channel,
            citizenHandle: trimmedName,
            content: citizenDescription,
            category: citizenLabel.trim() || undefined,
            latitude: mapsAddress.latitude ?? citizenCoords.latitude,
            longitude: mapsAddress.longitude ?? citizenCoords.longitude,
          })
          const job = await api.convertSocialMessageToJob(linkedSocialMessageId, convertPayload)
          await uploadPendingFiles(job.jobId)
          invalidateSocialMessages(queryClient, linkedSocialMessageId)
        }
      } else {
        const socialMessageId = await api.createSocialMessage({
          channel: citizenForm.channel,
          citizenHandle: trimmedName,
          content: citizenDescription,
          category: citizenLabel.trim() || undefined,
          latitude: mapsAddress.latitude ?? citizenCoords.latitude,
          longitude: mapsAddress.longitude ?? citizenCoords.longitude,
        })
        const job = await api.convertSocialMessageToJob(socialMessageId, convertPayload)
        await uploadPendingFiles(job.jobId)
        invalidateSocialMessages(queryClient, socialMessageId)
      }
      suppressNewRecordSound()
      invalidateJobs(queryClient)
      setCitizenForm(EMPTY_CITIZEN_FORM)
      setEditSocialMessageId(null)
      setCitizenLabel('')
      setCitizenConversationId(null)
      emitPageToast(t('tasks.newRequest.successMessage', 'Vatandaş talebi başarıyla oluşturuldu.'))
      navigateAfterCitizenRequest(navigate, returnToParam)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setSaving(false)
      setConfirmedKind(null)
    }
  }

  return (
    <div className="page-stack desktop-page-shell">
      <header className="sticky-page-header">
        <div className="page-header-row">
          <div className="space-y-1">
            <div className="page-kicker">{t('requests.create.kicker', 'Talep Akışı')}</div>
            <h1 className="page-title">{t('nav.createRequest', 'Talep Oluştur')}</h1>
            <p className="page-subtitle">{t('requests.create.subtitle', 'Talebin türünü seçin ve ilgili form üzerinden yeni kayıt başlatın.')}</p>
          </div>
        </div>
      </header>

      {error ? <div className="error error--create-request">{error}</div> : null}

      {!selectedKind ? (
        <section className={`grid gap-4 ${requestTypeOptions.length >= 3 ? 'lg:grid-cols-3' : requestTypeOptions.length === 1 ? 'max-w-xl' : 'lg:grid-cols-2'}`}>
          {isModuleUsable('internal') ? (
            <>
              <button
                type="button"
                className="section-card create-request-kind-card cursor-pointer text-left transition-colors hover:border-[color:var(--color-primary)]/40 hover:shadow-md"
                onClick={() => selectRequestKind('internal')}
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[color:var(--color-primary)]/10 text-[color:var(--color-primary)]">
                    <Building2 className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">{t('requests.create.internalTitle', 'Birim İçi')}</h2>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{t('requests.create.internalDescription', 'Kendi biriminizde olan talep sürecini oluşturun.')}</p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="section-card create-request-kind-card cursor-pointer text-left transition-colors hover:border-[color:var(--color-primary)]/40 hover:shadow-md"
                onClick={() => selectRequestKind('external')}
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <Workflow className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">{t('requests.create.externalTitle', 'Birim Dışı')}</h2>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{t('requests.create.externalDescription', 'Başka bir birime gidecek talep sürecini oluşturun.')}</p>
                  </div>
                </div>
              </button>
            </>
          ) : null}

          {canShowCitizenRequest ? (
            <button
              type="button"
              className="section-card create-request-kind-card cursor-pointer text-left transition-colors hover:border-[color:var(--color-primary)]/40 hover:shadow-md"
              onClick={() => selectRequestKind('citizen')}
            >
              <div className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                  <Phone className="size-4" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">{t('requests.create.citizenCallTitle', 'Vatandaş Çağrı Talebi')}</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{t('requests.create.citizenDescription', 'Vatandaştan gelen talebi manuel oluşturun.')}</p>
                </div>
              </div>
            </button>
          ) : null}
        </section>
      ) : null}

      {selectedKind === 'internal' ? (
        <form id="internal-request-form" noValidate className="section-card request-form request-form--readable grid min-w-0 max-w-full gap-4 xl:grid-cols-2" onSubmit={handleCreateInternal}>
          <div className="xl:col-span-2">
            <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-slate-950">
              <Building2 className="size-5 text-[color:var(--color-primary)]" />
              {t('requests.create.internalFormTitle', 'Birim İçi Talep Oluştur')}
            </h2>
            <p className="helper-copy">{t('tasks.newRequest.sectionDescription', 'Birim içi talep kaydını başlatmak için temel bilgileri giriniz.')}</p>
          </div>
          <div className="grid content-start gap-3">
            <div className="job-field">
              <span className="job-field-label">{t('tasks.newRequest.title', 'Talep Başlığı')} <span className="normal-case text-xs font-normal text-slate-400">{t('tasks.newRequest.maxChars', '(max 50 karakter)')}</span> <span className="text-red-500">*</span></span>
              <input
                className="field-input placeholder:text-[0.875rem]"
                required
                maxLength={50}
                placeholder={t('jobs.form.titlePlaceholder', 'Talep başlığı giriniz...')}
                value={internalForm.title}
                onChange={e => setInternalForm(current => ({ ...current, title: e.target.value }))}
                onBlur={() => setInternalForm(current => ({ ...current, title: normalizeTitleCaseField(current.title) ?? '' }))}
              />
            </div>
            <div className="job-field">
              <span className="job-field-label">
                {t('tasks.newRequest.ownerUser', 'Görevi Yapan Kişi/Birim')}
                {isManagerLike && <span className="text-red-500"> *</span>}
              </span>
              {isManagerLike ? (
                <SingleSelectDropdown
                  options={internalOwnerUserSelectOptions}
                  value={canSetInternalProject && internalForm.isProject && user?.userId
                    ? user.userId
                    : (internalForm.ownerUserIds[0] ?? '')}
                  onChange={userId => setInternalForm(current => ({ ...current, ownerUserIds: userId ? [userId] : [''] }))}
                  placeholder={t('tasks.newRequest.selectStaff', 'Personel seçiniz')}
                  disabled={canSetInternalProject && internalForm.isProject}
                  triggerClassName="create-request-core-placeholder"
                />
              ) : (
                <SingleSelectDropdown
                  options={internalOwnerUserSelectOptions}
                  value={internalForm.ownerUserIds[0] ?? ''}
                  onChange={userId => setInternalForm(current => ({ ...current, ownerUserIds: userId ? [userId] : [''] }))}
                  placeholder={t('tasks.newRequest.departmentPool', 'Birim Havuzu')}
                  triggerClassName="create-request-core-placeholder"
                />
              )}
            </div>
            <div className={`grid gap-3 ${canSetInternalProject ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
              <div className="job-field">
                <span className="job-field-label">{t('tasks.newRequest.priority', 'Öncelik')}</span>
                <SingleSelectDropdown
                  options={priorityOptions}
                  value={internalForm.priority}
                  onChange={priority => setInternalForm(current => ({ ...current, priority }))}
                  placeholder={t('tasks.newRequest.priority', 'Öncelik')}
                  triggerClassName="create-request-core-placeholder"
                />
              </div>
              <div className="job-field">
                <span className="job-field-label">{t('jobs.form.dueDate', 'Son Tarih')}</span>
                <DateTimePicker value={internalForm.dueDateUtc} onChange={v => setInternalForm(current => ({ ...current, dueDateUtc: clampDueDatePickerValue(v, 2, weekendDueMin) }))} placeholder={t('common.dateTimePickerPlaceholder', 'Tarih ve saat seçiniz')} triggerClassName="create-request-core-placeholder" forceUp minDateTime={earliestDueDatePickerValue(2, internalForm.dueDateUtc, weekendDueMin)} />
              </div>
              {canSetInternalProject ? (
                <div className="job-field">
                  <span className="job-field-label">{t('jobs.form.isProjectShort', 'Proje Mi')}</span>
                  <SingleSelectDropdown
                    options={yesNoOptions}
                    value={internalForm.isProject ? 'yes' : 'no'}
                    onChange={value => {
                      const isProject = value === 'yes'
                      setInternalForm(current => ({
                        ...current,
                        isProject,
                        ...(isProject && user?.userId ? { ownerUserIds: [user.userId] } : {}),
                      }))
                    }}
                    placeholder={t('jobs.form.isProjectShort', 'Proje Mi')}
                    menuClassName="create-request-project-menu"
                  />
                </div>
              ) : null}
            </div>
            {renderAddressFields(internalForm, (field, value) => setInternalForm(current => ({ ...current, [field]: value })), {
              coordinatesBelowNeighborhood: true,
              streetRowClassName: 'address-street-no-row grid grid-cols-[minmax(0,1fr)_8.25rem] gap-2',
              menuClassName: 'create-request-address-menu',
              menuScrollClassName: 'create-request-address-menu',
            })}
          </div>
          <div className="grid content-start gap-3">
            <div className="job-field min-h-0">
              <span className="job-field-label">{t('tasks.newRequest.description', 'Açıklama')} <span className="normal-case text-xs font-normal text-slate-400">(max 400 karakter)</span> <span className="text-red-500">*</span></span>
              <RichTextEditor
                value={internalForm.description}
                onChange={description => setInternalForm(current => ({ ...current, description }))}
                normalizeOnBlur={ensureLeadingCapitalRichText}
                required
                placeholder={t('jobs.form.descriptionPlaceholder', 'Talebinizi detaylı olarak açıklayınız...')}
                minHeight="min-h-64"
              />
            </div>
            <Button type="submit" disabled={saving || loading} className="gap-2">
              <Send className="size-4" />
              {saving ? t('common.saving', 'Kaydediliyor...') : editJobId ? t('common.update', 'Güncelle') : t('tasks.newRequest.submit', 'Talep Oluştur')}
            </Button>
          </div>
        </form>
      ) : null}

      {selectedKind === 'external' ? (
        <form id="external-request-form" noValidate className="section-card request-form request-form--readable grid min-w-0 max-w-full gap-3 xl:grid-cols-2" onSubmit={handleCreateExternal}>
          <div className="xl:col-span-2">
            <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-slate-950">
              <Workflow className="size-5 text-emerald-700" />
              {isReporter ? t('requests.create.reporterFormTitle', 'Talep Oluştur') : t('requests.create.externalFormTitle', 'Birim Dışı Talep Oluştur')}
            </h2>
            <p className="helper-copy">{isReporter ? t('requests.create.reporterFormDescription', 'Talep kaydını başlatmak için temel bilgileri girin.') : t('requests.create.externalFormDescription', 'Birim dışı talep kaydını başlatmak için temel bilgileri girin.')}</p>
          </div>
          <div className="grid content-start gap-3">
            <div className="job-field">
              <label className="job-field-label" htmlFor="request-title">{t('tasks.newRequest.title', 'Talep Başlığı')} <span className="normal-case text-xs font-normal text-slate-400">{t('tasks.newRequest.maxChars', '(max 50 karakter)')}</span> <span className="text-red-500">*</span></label>
              <input
                id="request-title"
                className="field-input placeholder:text-[0.875rem]"
                type="text"
                maxLength={50}
                placeholder={t('jobs.form.titlePlaceholder', 'Talep başlığı giriniz...')}
                value={externalForm.title}
                onChange={e => setExternalForm(current => ({ ...current, title: e.target.value }))}
                onBlur={() => setExternalForm(current => ({ ...current, title: normalizeTitleCaseField(current.title) ?? '' }))}
                required
              />
            </div>
            <div className={`grid gap-3 ${isReporter ? 'md:items-start md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]' : 'md:items-end md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'}`}>
              <div className="job-field min-w-0">
                <label className="job-field-label" htmlFor="request-target-dept">{t('jobs.form.targetDepartment', 'Talebin Gideceği Birim')} <span className="text-red-500">*</span></label>
                <SingleSelectDropdown
                  searchable
                  options={targetDepartmentSelectOptions}
                  value={externalForm.targetDepartmentId}
                  onChange={targetDepartmentId => setExternalForm(current => ({ ...current, targetDepartmentId }))}
                  placeholder={t('requests.create.targetDepartmentsPlaceholder', 'Departman seçiniz')}
                  searchPlaceholder={t('common.search', 'Ara...')}
                  triggerClassName="create-request-core-placeholder"
                  menuClassName="create-request-target-department-menu"
                />
              </div>
              <div className="job-field min-w-0">
                <label className="job-field-label" htmlFor="request-priority">{t('jobs.form.priority')}</label>
                <SingleSelectDropdown
                  options={priorityOptions}
                  value={externalForm.priority}
                  onChange={priority => setExternalForm(current => ({ ...current, priority }))}
                  placeholder={t('jobs.form.priority', 'Öncelik')}
                  triggerClassName="create-request-core-placeholder"
                  menuClassName={isReporter ? 'reporter-create-priority-menu' : undefined}
                />
              </div>
              {isReporter ? (
                <div className="job-field min-w-0">
                  <label className="job-field-label" htmlFor="request-is-project">{t('jobs.form.isProjectShort', 'Proje Mi')}</label>
                  <SingleSelectDropdown
                    options={yesNoOptions}
                    value={externalForm.isProject ? 'yes' : 'no'}
                    onChange={value => setExternalForm(current => ({ ...current, isProject: value === 'yes' }))}
                    placeholder={t('jobs.form.isProjectShort', 'Proje Mi')}
                    menuClassName="reporter-create-project-menu"
                  />
                </div>
              ) : null}
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="job-field">
                <label className="job-field-label" htmlFor="request-start-date">{t('jobs.form.startDate')}</label>
                {/* Başlangıç ≥ şimdi; seçilirse Son Tarih ≥ başlangıç+2s (#6a6f6301). */}
                <DateTimePicker
                  id="request-start-date"
                  value={externalForm.startDateUtc}
                  onChange={v => setExternalForm(current => {
                    const startDateUtc = clampStartDatePickerValue(v)
                    const dueDateUtc = current.dueDateUtc
                      ? clampDueDateRelativeToStart(current.dueDateUtc, startDateUtc, 2, weekendDueMin)
                      : current.dueDateUtc
                    return { ...current, startDateUtc, dueDateUtc }
                  })}
                  minDateTime={earliestStartDatePickerValue()}
                  placeholder={t('common.dateTimePickerPlaceholder', 'Tarih ve saat seçiniz')}
                  triggerClassName="create-request-core-placeholder"
                  forceUp
                />
              </div>
              <div className="job-field">
                <label className="job-field-label" htmlFor="request-due-date">{t('jobs.form.dueDate')}</label>
                <DateTimePicker
                  id="request-due-date"
                  value={externalForm.dueDateUtc}
                  onChange={v => setExternalForm(current => ({
                    ...current,
                    dueDateUtc: clampDueDateRelativeToStart(v, current.startDateUtc, 2, weekendDueMin),
                  }))}
                  minDateTime={earliestDueDateRelativeToStart(externalForm.startDateUtc, 2, externalForm.dueDateUtc, weekendDueMin)}
                  placeholder={t('common.dateTimePickerPlaceholder', 'Tarih ve saat seçiniz')}
                  triggerClassName="create-request-core-placeholder"
                  forceUp
                />
              </div>
            </div>
            {renderAddressFields(externalForm, (field, value) => setExternalForm(current => ({ ...current, [field]: value })), {
              coordinatesBelowNeighborhood: true,
              streetRowClassName: 'address-street-no-row grid grid-cols-[minmax(0,1fr)_8.25rem] gap-2',
              menuClassName: 'create-request-address-menu',
              menuScrollClassName: 'create-request-address-menu',
            })}
          </div>
          <div className="grid content-start gap-3">
            <div className="job-field min-h-0">
              <span className="job-field-label">{t('jobs.form.description')} <span className="normal-case text-xs font-normal text-slate-400">(max 400 karakter)</span> <span className="text-red-500">*</span></span>
              <RichTextEditor
                value={externalForm.description}
                onChange={description => setExternalForm(current => ({ ...current, description }))}
                normalizeOnBlur={ensureLeadingCapitalRichText}
                required
                placeholder={t('jobs.form.descriptionPlaceholder', 'Talebinizi detaylı olarak açıklayınız...')}
                minHeight="min-h-48"
              />
            </div>
            <Button type="submit" disabled={saving || loading} className="gap-2">
              <Send className="size-4" />
              {saving ? t('common.saving', 'Kaydediliyor...') : editJobId ? t('common.update', 'Güncelle') : t('tasks.newRequest.submit', 'Talep Oluştur')}
            </Button>
          </div>
        </form>
      ) : null}

      {selectedKind === 'citizen' ? (
        <form id="citizen-request-form" noValidate className="section-card request-form request-form--readable grid min-w-0 max-w-full gap-4 xl:grid-cols-[minmax(0,0.9fr)_minmax(22rem,1.1fr)]" onSubmit={handleCreateCitizen}>
          <div className="xl:col-span-2">
            <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-slate-950">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                <Phone className="size-4" />
              </span>
              {t('requests.create.citizenCallFormTitle', 'Vatandaş Çağrı Talebi Oluştur')}
            </h2>
            <p className="helper-copy">{t('settings.citizen.sectionDescription', 'Sosyal medya entegrasyonu dışından gelen talepler için manuel kayıt oluşturun.')}</p>
          </div>
          <div className="grid content-start gap-3">
            <div className="job-field">
              <label className="job-field-label" htmlFor="citizen-request-title">{t('tasks.newRequest.title', 'Talep Başlığı')} <span className="normal-case text-xs font-normal text-slate-400">{t('tasks.newRequest.maxChars', '(max 50 karakter)')}</span> <span className="text-red-500">*</span></label>
              <input
                id="citizen-request-title"
                className="field-input placeholder:text-[0.875rem]"
                type="text"
                maxLength={50}
                placeholder={t('jobs.form.titlePlaceholder', 'Talep başlığı giriniz...')}
                value={citizenForm.title}
                onChange={event => setCitizenForm(current => ({ ...current, title: event.target.value }))}
                onBlur={() => setCitizenForm(current => ({ ...current, title: normalizeTitleCaseField(current.title) ?? '' }))}
                required
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="job-field">
                <label className="job-field-label" htmlFor="citizen-request-target-dept">{t('jobs.form.targetDepartment', 'Talebin Gideceği Birim')} <span className="text-red-500">*</span></label>
                <SingleSelectDropdown
                  options={citizenTargetDepartmentSelectOptions}
                  value={citizenForm.targetDepartmentId}
                  onChange={targetDepartmentId => setCitizenForm(current => ({ ...current, targetDepartmentId }))}
                  placeholder={t('requests.create.targetDepartmentsPlaceholder', 'Departman seçiniz')}
                  triggerClassName="create-request-core-placeholder"
                />
              </div>
              <div className="job-field">
                <label className="job-field-label" htmlFor="citizen-request-priority">{t('jobs.form.priority', 'Öncelik')}</label>
                <SingleSelectDropdown
                  options={priorityOptions}
                  value={citizenForm.priority}
                  onChange={priority => setCitizenForm(current => ({ ...current, priority }))}
                  placeholder={t('jobs.form.priority', 'Öncelik')}
                  triggerClassName="create-request-core-placeholder"
                />
              </div>
            </div>
            {renderAddressFields(
              citizenForm,
              (field, value) => setCitizenForm(current => ({ ...current, [field]: value })),
              {
                sectionTitle: t('requests.create.jobAddressSection', 'Talebin Adres Bilgisi (İsteğe Bağlı)'),
                sectionTitleClassName: 'citizen-call-job-address-label-blink',
                smallerPlaceholders: true,
                coordinatesBelowNeighborhood: true,
                menuClassName: 'citizen-call-address-menu',
                menuScrollClassName: 'citizen-call-address-menu',
              },
            )}
          </div>
          <div className="grid content-start gap-3">
            <div className="grid gap-3 md:grid-cols-2">
              <label className="job-field">
                <span className="job-field-label">{t('settings.citizen.citizenName', 'Vatandaş Adı')} <span className="text-red-500">*</span></span>
                <input
                  className="field-input placeholder:text-[0.92rem]"
                  required
                  maxLength={50}
                  placeholder={t('settings.citizen.citizenNamePlaceholder', 'Vatandaş adı giriniz...')}
                  value={citizenForm.citizenHandle}
                  onChange={event => setCitizenForm(current => ({ ...current, citizenHandle: event.target.value }))}
                  onBlur={() => setCitizenForm(current => ({ ...current, citizenHandle: normalizeTitleCaseField(current.citizenHandle) ?? '' }))}
                />
              </label>
              <label className="job-field">
                <span className="job-field-label">{t('settings.citizen.citizenPhone', 'Telefon No')} <span className="text-red-500">*</span></span>
                <div className="flex items-center gap-1.5">
                  <CountryCallingCodeSelect
                    className="w-[6.35rem] shrink-0"
                    value={citizenForm.phoneCountryIso}
                    onChange={iso => setCitizenForm(current => ({
                      ...current,
                      phoneCountryIso: iso,
                      citizenPhone: '',
                    }))}
                  />
                  <input
                    className="field-input min-w-0 flex-1 text-[0.875rem] placeholder:text-[0.875rem]"
                    required
                    inputMode="numeric"
                    pattern={citizenForm.phoneCountryIso === 'TR' ? '[0-9 ]*' : '[0-9]*'}
                    maxLength={citizenForm.phoneCountryIso === 'TR' ? 13 : getPhoneNsnLength(citizenForm.phoneCountryIso).max}
                    placeholder={citizenForm.phoneCountryIso === 'TR' ? '5XX XXX XX XX' : ''}
                    value={citizenForm.phoneCountryIso === 'TR'
                      ? formatTrNationalGrouped(citizenForm.citizenPhone)
                      : citizenForm.citizenPhone}
                    onChange={event => setCitizenForm(current => {
                      const nsn = getPhoneNsnLength(current.phoneCountryIso)
                      if (current.phoneCountryIso === 'TR') {
                        const pasted = tryParsePastedCitizenPhone('TR', event.target.value)
                        if (pasted) {
                          return {
                            ...current,
                            phoneCountryIso: pasted.iso,
                            citizenPhone: pasted.national,
                          }
                        }
                        return {
                          ...current,
                          citizenPhone: sanitizeMobilePhoneInput(event.target.value, current.citizenPhone, nsn.max),
                        }
                      }
                      return {
                        ...current,
                        citizenPhone: sanitizeForeignNationalInput(
                          event.target.value,
                          getCountryCallingCode(current.phoneCountryIso).dial,
                          nsn.max,
                        ),
                      }
                    })}
                  />
                </div>
              </label>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="job-field">
                <span className="job-field-label">{t('settings.citizen.channel', 'Talep Kanalı')}</span>
                <div className="flex gap-1">
                  {CITIZEN_CHANNELS.map(channel => (
                    <button
                      key={channel}
                      type="button"
                      onClick={() => setCitizenForm(current => ({ ...current, channel }))}
                      className={`inline-flex items-center justify-center gap-2 rounded-lg border bg-white px-4 py-1.5 text-sm font-semibold transition-colors ${
                        citizenForm.channel === channel
                          ? 'border-sky-500 text-sky-600'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <ChannelIcon channel={channel} className="size-4 shrink-0" />
                      <span className="truncate text-center leading-tight">{t(`settings.citizen.channels.${channel}`, channel)}</span>
                    </button>
                  ))}
                </div>
              </div>
              {/* Talep Kanalı'nın sağında WhatsApp profilindeki Talep Etiketi bloğunun klonu (card #1561). */}
              <div className="job-field">
                <span className="job-field-label">{t('whatsapp.label', 'Talep Etiketi')}</span>
                <div className="request-tag-create-block">
                  <input
                    className="field-input citizen-request-tag-input request-tag-create-value min-w-0 w-full text-xs disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-600 disabled:placeholder:text-slate-600"
                    value={citizenLabel}
                    readOnly
                    disabled
                    placeholder={t('whatsapp.requestTagPlaceholder', 'Talep Etiketi seçiniz...')}
                  />
                  {canManageRequestTags && (
                    <div className="request-tag-create-actions">
                      <RequestTagPicker
                        largeText
                        compactMenuText
                        smallButtonText
                        tags={requestTags}
                        selectedName={citizenLabel}
                        onSelect={label => void handleCitizenLabelSelect(label)}
                        onClear={() => void handleCitizenLabelSelect('')}
                      />
                      <RequestTagAddButton largeText onChanged={() => void loadRequestTags()} />
                    </div>
                  )}
                </div>
              </div>
            </div>
            {renderAddressFields(
              {
                neighborhood: citizenForm.citizenNeighborhood,
                street: citizenForm.citizenStreet,
                streetNo: citizenForm.citizenStreetNo,
                openAddress: citizenForm.citizenOpenAddress,
              },
              (field, value) => setCitizenForm(current => ({
                ...current,
                citizenNeighborhood: field === 'neighborhood' ? value : current.citizenNeighborhood,
                citizenStreet: field === 'street' ? value : current.citizenStreet,
                citizenStreetNo: field === 'streetNo' ? value : current.citizenStreetNo,
                citizenOpenAddress: field === 'openAddress' ? value : current.citizenOpenAddress,
              })),
              {
                sectionTitle: t('requests.create.citizenAddressSection', 'Vatandaş Adres Bilgisi (İsteğe Bağlı)'),
                includePhotoUpload: false,
                smallerPlaceholders: true,
                showCoordinates: false,
                neighborhoodStreetRowClass: 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]',
                streetRowClassName:
                  'address-street-no-row citizen-call-address-street-row grid grid-cols-[minmax(0,1.12fr)_9.15rem] gap-2 w-full',
                streetNoColumnClassName: 'lg:w-[9.15rem] lg:min-w-[9.15rem] lg:max-w-[9.15rem]',
                menuClassName: 'citizen-call-address-menu',
                menuScrollClassName: 'citizen-call-address-menu',
              },
            )}
            <div className="job-field min-h-0">
              <span className="job-field-label">{t('settings.citizen.content', 'Açıklama')} <span className="normal-case text-xs font-normal text-slate-400">(max 400 karakter)</span> <span className="text-red-500">*</span></span>
              <RichTextEditor
                value={citizenForm.content}
                onChange={content => setCitizenForm(current => ({ ...current, content }))}
                normalizeOnBlur={ensureLeadingCapitalRichText}
                required
                placeholder={t('settings.citizen.contentPlaceholder', 'Vatandaş talebini detaylı olarak açıklayınız...')}
                minHeight="min-h-[9rem]"
              />
            </div>
            <Button type="submit" disabled={saving || loading} className="gap-2">
              <Send className="size-4" />
              {saving ? t('common.saving', 'Kaydediliyor...') : editJobId ? t('common.update', 'Güncelle') : t('requests.create.citizenCallSubmit', 'Talep Oluştur')}
            </Button>
          </div>
        </form>
      ) : null}
      <ConfirmDialog state={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </div>
  )
}
