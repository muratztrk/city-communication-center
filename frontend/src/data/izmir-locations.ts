import { toTitleCaseTr } from '../utils/textNormalization'

export interface IzmirDistrict {
  id: string
  name: string
  neighborhoods: string[]
}

export const IZMIR_DISTRICTS: IzmirDistrict[] = [
  {
    id: 'aliaga',
    name: 'Aliağa',
    neighborhoods: [
      'Aliağa Merkez', 'Bağarası', 'Çakmaklı', 'Değirmendere', 'Horozgediği',
      'İtfaiye', 'Maltepe', 'Narlıdere', 'Neopolis', 'Ortaklar', 'Şakran', 'Turan',
    ],
  },
  {
    id: 'balcova',
    name: 'Balçova',
    neighborhoods: [
      'Atatürk', 'Çamkule', 'Fevzipaşa', 'İnciraltı', 'Mithatpaşa', 'Teleferik',
    ],
  },
  {
    id: 'bayindir',
    name: 'Bayındır',
    neighborhoods: [
      'Adnan Menderes', 'Akçaova', 'Bayındır Merkez', 'Cumhuriyet', 'Dereköy',
      'Hamidiye', 'Karabağ', 'Kayalıdere', 'Pınarköy', 'Sarıkız', 'Yayla',
    ],
  },
  {
    id: 'bayrakli',
    name: 'Bayraklı',
    neighborhoods: [
      'Bahar', 'Bayraklı', 'Çiçek', 'Doğanlar', 'Emrez', 'Gevrekli', 'Osmangazi',
      'Pınarbaşı', 'Postacılar', 'Şehit Nevzat Çiftçi', 'Turan',
    ],
  },
  {
    id: 'bergama',
    name: 'Bergama',
    neighborhoods: [
      'Aşağı Bergama', 'Atatürk', 'Cumhuriyet', 'Gazipaşa', 'Hisaraltı',
      'İnönü', 'Kurtuluş', 'Maltepe', 'Tabak', 'Ulucami', 'Yukarı Bergama',
    ],
  },
  {
    id: 'beydağ',
    name: 'Beydağ',
    neighborhoods: [
      'Beydağ Merkez', 'Camikebir', 'Cumhuriyet', 'Dereköy', 'Göçbeyli',
      'Kınık', 'Kurtuluş', 'Pınarköy', 'Yeşilköy',
    ],
  },
  {
    id: 'bornova',
    name: 'Bornova',
    neighborhoods: [
      'Atatürk', 'Bornova Merkez', 'Cumhuriyet', 'Doğanlar', 'Evka-1',
      'Evka-2', 'Evka-3', 'Görece', 'İnönü', 'Kayalar', 'Kazımdirik',
      'Kültür', 'Mevlana', 'Naldöken', 'Pınarbaşı', 'Sanayi', 'Yunus Emre',
    ],
  },
  {
    id: 'buca',
    name: 'Buca',
    neighborhoods: [
      'Adatepe', 'Atatürk', 'Buca Merkez', 'Cumhuriyet', 'Çamlıkule',
      'Çamlıpınar', 'Çimento', 'Doğu', 'Fatih', 'Gürçeşme', 'Huzur',
      'Kızılay', 'Kuruçeşme', 'Pınarbaşı', 'Seyhan', 'Şirinyer', 'Tınaztepe',
      'Türkan', 'Yaylacık',
    ],
  },
  {
    id: 'cesme',
    name: 'Çeşme',
    neighborhoods: [
      'Çeşme Merkez', 'Çiftlikköy', 'Dalyan', 'Germiyan', 'İldir', 'Ovacık', 'Reisdere',
    ],
  },
  {
    id: 'cigli',
    name: 'Çiğli',
    neighborhoods: [
      'Aktepe', 'Atakent', 'Atatürk', 'Balatçık', 'Çiğli Merkez', 'Egekent',
      'Güzeltepe', 'Işıkkent', 'Maltepe', 'Sasalı',
    ],
  },
  {
    id: 'dikili',
    name: 'Dikili',
    neighborhoods: [
      'Bademli', 'Çandarlı', 'Dikili Merkez', 'Kabakum', 'Kaynarca', 'Salihler',
    ],
  },
  {
    id: 'foca',
    name: 'Foça',
    neighborhoods: [
      'Foça Merkez', 'Kozbeyli', 'Reşadiye', 'Yenifoça',
    ],
  },
  {
    id: 'gaziemir',
    name: 'Gaziemir',
    neighborhoods: [
      'Atatürk', 'Emrez', 'Gaziemir Merkez', 'İnönü', 'Küçükdağlı', 'Limontepe', 'Ziya Gökalp',
    ],
  },
  {
    id: 'guzelbahe',
    name: 'Güzelbahçe',
    neighborhoods: [
      'Atatürk', 'Güzelbahçe Merkez', 'Kavaklıdere', 'Seferihisar',
    ],
  },
  {
    id: 'karabaglar',
    name: 'Karabağlar',
    neighborhoods: [
      'Altıeylül', 'Bozyaka', 'Cennetçeşme', 'Dedebaşı', 'Fatih', 'Gürpınar',
      'Küçükbahçe', 'Mıdık', 'Muhtarpaşa', 'Naldöken', 'Ovalıbademler',
      'Sürdü', 'Taşkent', 'Uzundere', 'Yeşilyurt',
    ],
  },
  {
    id: 'karaburun',
    name: 'Karaburun',
    neighborhoods: [
      'Balıklıova', 'İskele', 'Karaburun Merkez', 'Mordoğan', 'Salman',
    ],
  },
  {
    id: 'karsiyaka',
    name: 'Karşıyaka',
    neighborhoods: [
      'Aksoy', 'Atatürk', 'Bostanlı', 'Cumhuriyet', 'Donanmacı', 'Goncalar',
      'Kayalar', 'Nergiz', 'Şemikler', 'Tersane', 'Yalı',
    ],
  },
  {
    id: 'kemalpasa',
    name: 'Kemalpaşa',
    neighborhoods: [
      'Atatürk', 'Cumhuriyet', 'Hasanlar', 'Kemalpaşa Merkez', 'Kızılçullu',
      'Naldöken', 'Pilavtepe', 'Sarnıç',
    ],
  },
  {
    id: 'kinik',
    name: 'Kınık',
    neighborhoods: [
      'Cumhuriyet', 'Kınık Merkez', 'Korucu', 'Mallıca', 'Pınarköy', 'Yolbaşı',
    ],
  },
  {
    id: 'kiraz',
    name: 'Kiraz',
    neighborhoods: [
      'Ardıçlı', 'Cumhuriyet', 'Fatih', 'Kiraz Merkez', 'Naldöken', 'Yenimahalle',
    ],
  },
  {
    id: 'konak',
    name: 'Konak',
    neighborhoods: [
      'Akdeniz', 'Altay', 'Atatürk', 'Ballıkuyu', 'Cambazlı', 'Darağaç',
      'Etiler', 'Güzelyalı', 'Kahramanlar', 'Kadifekale', 'Konak Merkez',
      'Mithatpaşa', 'Tepecik', 'Umurbey', 'Uzundere', 'Varyant',
    ],
  },
  {
    id: 'menderes',
    name: 'Menderes',
    neighborhoods: [
      'Cumaovası', 'Gümüldür', 'Menderes Merkez', 'Orhanlı', 'Özdere', 'Sarıkaya',
    ],
  },
  {
    id: 'menemen',
    name: 'Menemen',
    neighborhoods: [
      'Atatürk', 'Cumhuriyet', 'Emiralem', 'Fatih', 'Görece', 'İnönü',
      'Maltepe', 'Menemen Merkez', 'Ulucak', 'Yeni Menemen',
    ],
  },
  {
    id: 'narlidere',
    name: 'Narlıdere',
    neighborhoods: [
      'Adnan Saygun', 'Altınyunus', 'Bahçelerarası', 'Doğa', 'Gazipaşa',
      'Narlıdere Merkez', 'Ormantepe',
    ],
  },
  {
    id: 'odemis',
    name: 'Ödemiş',
    neighborhoods: [
      'Birlik', 'Cumhuriyet', 'Devrim', 'Fatih', 'Gazi', 'Kurtuluş',
      'Mithatpaşa', 'Müftü', 'Ödemiş Merkez', 'Ulucami', 'Yenimahalle',
    ],
  },
  {
    id: 'seferihisar',
    name: 'Seferihisar',
    neighborhoods: [
      'Atatürk', 'Cumhuriyet', 'Gazi', 'Orhanköy', 'Payamlı', 'Seferihisar Merkez',
      'Sığacık', 'Teos',
    ],
  },
  {
    id: 'selcuk',
    name: 'Selçuk',
    neighborhoods: [
      'Atatürk', 'Cumhuriyet', 'Efes', 'Gazi', 'İsabey', 'Kuşadası Caddesi',
      'Selçuk Merkez', 'Şirince',
    ],
  },
  {
    id: 'tire',
    name: 'Tire',
    neighborhoods: [
      '4 Eylül',
      'Adnan Menderes',
      'Akçaşehir',
      'Akkoyunlu',
      'Akmescit',
      'Akyurt',
      'Alacalı',
      'Alaylı',
      'Armutlu',
      'Atatürk',
      'Ayaklıkırı',
      'Bahariye',
      'Başköy',
      'Boynuyoğun',
      'Büyükkale',
      'Büyükkemerdere',
      'Büyükkömürcü',
      'Cambazlı',
      'Cumhuriyet',
      'Çayırlı',
      'Çeriközü',
      'Çiniyeri',
      'Çobanköy',
      'Çukurköy',
      'Dağdere',
      'Dallık',
      'Dere',
      'Derebaşı',
      'Dereli',
      'Dibekçi',
      'Doyranlı',
      'Duatepe',
      'Dumlupınar',
      'Dündarlı',
      'Eğridere',
      'Ertuğrul',
      'Eskioba',
      'Fatih',
      'Gökçen',
      'Halkapınar',
      'Hasançavuşlar',
      'Hisarlık',
      'Hürriyet',
      'Işıklar',
      'Işıklı',
      'İbni Melek',
      'İbni Melek OSB',
      'İhsaniye',
      'İpekçiler',
      'İstiklal',
      'Kahrat',
      'Kaplan',
      'Karaca Ali',
      'Karateke',
      'Ketenci',
      'Kırtepe',
      'Kızılcahavlu',
      'Kireli',
      'Kocaaliler',
      'Kurşak',
      'Kurtuluş',
      'Küçükburun',
      'Küçükkale',
      'Küçükkemerdere',
      'Küçükkömürcü',
      'Kürdüllü',
      'Mahmutlar',
      'Mehmetler',
      'Musalar',
      'Ortaköy',
      'Osmancık',
      'Paşa',
      'Peşrefli',
      'Sarılar',
      'Saruhanlı',
      'Somak',
      'TOKİ',
      'Topalak',
      'Toparlar',
      'Turan',
      'Turgutlu',
      'Üzümler',
      'Yamandere',
      'Yeğenli',
      'Yemişler',
      'Yeni',
      'Yeniçiftlik',
      'Yenioba',
      'Yenişehir',
    ],
  },
  {
    id: 'torbali',
    name: 'Torbalı',
    neighborhoods: [
      'Atatürk', 'Cumhuriyet', 'Dereköy', 'Fatih', 'Gazi', 'Karabağ',
      'Kurtuluş', 'Maltepe', 'Pancar', 'Torbalı Merkez', 'Ulucami', 'Yenimahalle',
    ],
  },
  {
    id: 'urla',
    name: 'Urla',
    neighborhoods: [
      'Bademler', 'Barbaros', 'Değirmendere', 'Gülbahçe', 'İskele', 'Kocadere',
      'Köyiçi', 'Nohutalan', 'Ovacık', 'Urla Merkez',
    ],
  },
]

export const MUNICIPALITY_DISTRICT_KEY = 'ccc_municipality_district'
export const MUNICIPALITY_DISTRICT_CHANGED_EVENT = 'ccc-municipality-district-changed'
/** TenantSettings.Theme içinde kurum ilçesini sunucuda saklamak için (#6a75b1ae). */
export const MUNICIPALITY_DISTRICT_THEME_PREFIX = 'ccc-district:'

export function encodeMunicipalityDistrictTheme(districtId: string): string {
  return `${MUNICIPALITY_DISTRICT_THEME_PREFIX}${districtId}`
}

export function parseMunicipalityDistrictTheme(theme: string | null | undefined): string | null {
  if (!theme?.startsWith(MUNICIPALITY_DISTRICT_THEME_PREFIX)) return null
  return normalizeDistrictId(theme.slice(MUNICIPALITY_DISTRICT_THEME_PREFIX.length))
}

export function normalizeDistrictId(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  if (!trimmed) return null

  const lowercaseCandidates = new Set([
    trimmed.toLowerCase(),
    trimmed.toLocaleLowerCase('tr'),
  ])
  const district = IZMIR_DISTRICTS.find(item =>
    lowercaseCandidates.has(item.id.toLowerCase())
    || lowercaseCandidates.has(item.name.toLowerCase())
    || lowercaseCandidates.has(item.name.toLocaleLowerCase('tr')),
  )
  return district?.id ?? null
}

export function getSavedDistrictId(): string {
  return normalizeDistrictId(localStorage.getItem(MUNICIPALITY_DISTRICT_KEY)) ?? 'tire'
}

function neighborhoodMatchKey(value: string) {
  return value
    .trim()
    .toLocaleLowerCase('tr')
    .replace(/\s+mahallesi$/, '')
    .replace(/\s+/g, ' ')
}

/** e-Devlet bilgilendirmede katalogdaki her mahalle seçiliyse liste yerine Tümü. */
export function formatInformationNeighborhoods(value: string | null | undefined): string | null {
  const raw = value?.trim()
  if (!raw) return null
  const selected = new Set(raw.split(',').map(neighborhoodMatchKey).filter(Boolean))
  const districtId = typeof localStorage === 'undefined' ? 'tire' : getSavedDistrictId()
  const catalog = IZMIR_DISTRICTS.find(item => item.id === districtId)?.neighborhoods ?? []
  if (catalog.length === 0 || selected.size < catalog.length) return raw
  return catalog.every(name => selected.has(neighborhoodMatchKey(name))) ? 'Tümü' : raw
}

export function getDistrictName(districtId: string): string {
  return IZMIR_DISTRICTS.find(d => d.id === districtId)?.name ?? 'Tire'
}

export function saveDistrictId(id: string): boolean {
  const normalizedId = normalizeDistrictId(id)
  if (!normalizedId) return false

  localStorage.setItem(MUNICIPALITY_DISTRICT_KEY, normalizedId)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MUNICIPALITY_DISTRICT_CHANGED_EVENT, { detail: normalizedId }))
  }
  return true
}

/** Kurum Konumu CBS Adres Ara seçimleri (#2652). İlçe Theme'de kalır. */
export const MUNICIPALITY_CBS_ADDRESS_KEY = 'ccc_municipality_cbs_address'

export type MunicipalityCbsAddress = {
  districtId: string
  neighborhoodId: string
  streetId: string
  doorNoId: string
}

export function loadMunicipalityCbsAddress(): MunicipalityCbsAddress | null {
  try {
    const raw = localStorage.getItem(MUNICIPALITY_CBS_ADDRESS_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<MunicipalityCbsAddress>
    const districtId = normalizeDistrictId(parsed.districtId ?? '')
    if (!districtId) return null
    return {
      districtId,
      neighborhoodId: typeof parsed.neighborhoodId === 'string' ? parsed.neighborhoodId : '',
      streetId: typeof parsed.streetId === 'string' ? parsed.streetId : '',
      doorNoId: typeof parsed.doorNoId === 'string' ? parsed.doorNoId : '',
    }
  } catch {
    return null
  }
}

export function saveMunicipalityCbsAddress(address: MunicipalityCbsAddress): void {
  localStorage.setItem(MUNICIPALITY_CBS_ADDRESS_KEY, JSON.stringify(address))
}

export function getNeighborhoodsForDistrict(districtId: string): string[] {
  return (IZMIR_DISTRICTS.find(d => d.id === districtId)?.neighborhoods ?? [])
    .map(name => toTitleCaseTr(name))
}

const GEOCODE_NEIGHBORHOOD_SUFFIXES = [
  ' mahallesi',
  ' mah.',
  ' mah',
] as const

export function compactNeighborhoodKey(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('tr')
    .replace(/[\s.'’-]+/g, '')
}

export function findCbsOptionIdByName(
  options: Array<{ id: string; name: string }> | undefined,
  name: string,
): string {
  const key = compactNeighborhoodKey(name)
  if (!key || !options?.length) return ''
  return options.find(item => compactNeighborhoodKey(item.name) === key)?.id ?? ''
}

function stripGeocodeNeighborhoodSuffixes(value: string): string {
  let current = value.trim()
  for (;;) {
    const lower = current.toLocaleLowerCase('tr')
    const suffix = GEOCODE_NEIGHBORHOOD_SUFFIXES.find(item => lower.endsWith(item))
    if (!suffix) return current
    current = current.slice(0, current.length - suffix.length).trim()
  }
}

/**
 * Harita geocode için mahalle adını ilçe kataloğuna indirger.
 * Tam katalog adı önce eşleşir — İbni Melek OSB, İbni Melek mahallesine
 * indirgenmez (#2661). Yalnız "mahalle/mah" soneki atılır.
 */
export function canonicalizeNeighborhoodForGeocode(
  neighborhood: string | null | undefined,
  districtName?: string | null,
): string {
  const raw = neighborhood?.trim() ?? ''
  if (!raw) return ''

  const districtKey = (districtName ?? 'Tire').trim().toLocaleLowerCase('tr')
  const district = IZMIR_DISTRICTS.find(item => item.name.toLocaleLowerCase('tr') === districtKey)
  const catalog = district?.neighborhoods ?? []

  const compactRaw = compactNeighborhoodKey(raw)
  const exact = catalog.find(name => compactNeighborhoodKey(name) === compactRaw)
  if (exact) return exact

  const stripped = stripGeocodeNeighborhoodSuffixes(raw)
  const compact = compactNeighborhoodKey(stripped)
  if (!compact) return stripped

  const strippedExact = catalog.find(name => compactNeighborhoodKey(name) === compact)
  return strippedExact ?? stripped
}
