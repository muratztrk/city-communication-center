export function toTitleCaseTr(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('tr')
    .replace(/(^|[\s/('.0-9-])(\p{L})/gu, (_, prefix: string, letter: string) => `${prefix}${letter.toLocaleUpperCase('tr')}`)
}

export function normalizeTitleCaseField(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? toTitleCaseTr(trimmed) : null
}

/** e-Devlet Adres Tarifi: yalnız iç kapı / hane no. İletişim adresi (BasvuranAcikAdres) buraya yazılmaz. */
export function formatEdevletAddressNote(hane: string | null | undefined, fallback?: string | null): string | null {
  const door = hane?.trim()
  if (door) return door.toLocaleLowerCase('tr').startsWith('hane no') ? door : `Hane No:${door}`
  return formatEdevletStoredAddressNote(fallback)
}

export function formatEdevletStoredAddressNote(value: string | null | undefined): string | null {
  const text = value?.trim()
  if (!text) return null
  if (text.toLocaleLowerCase('tr').startsWith('hane no')) return text
  // Ham IcKapiNo: 5, 5A, 5/A, 5-1, A. Uzun iletişim adresi (boşluklu) gizlenir.
  if (text.length <= 20 && /^[0-9A-Za-zÇĞİÖŞÜçğıöşü][0-9A-Za-zÇĞİÖŞÜçğıöşü/\-.]*$/u.test(text)) {
    return `Hane No:${text}`
  }
  return null
}

/** e-Devlet olay yeri: her kelimenin ilk harfi büyük. */
export function formatEdevletIncidentAddress(fields: {
  neighborhood?: string | null
  street?: string | null
  streetNo?: string | null
  openAddress?: string | null
}) {
  const hane = formatEdevletStoredAddressNote(fields.openAddress)
  return {
    neighborhood: normalizeTitleCaseField(fields.neighborhood),
    street: normalizeTitleCaseField(fields.street),
    streetNo: normalizeTitleCaseField(fields.streetNo),
    openAddress: hane ? normalizeTitleCaseField(hane) : null,
  }
}

/** Metnin yalnızca ilk harfi büyük, diğer harfler küçük (#6abfad6c). */
export function toSentenceCaseTr(value: string | null | undefined): string {
  const trimmed = value?.trim()
  if (!trimmed) return ''
  return trimmed
    .toLocaleLowerCase('tr')
    .replace(/\p{L}/u, letter => letter.toLocaleUpperCase('tr'))
}

/** Yalnızca ilk harfi TR büyük yapar (#6a6f496e); zaten büyükse değişmez. */
export function ensureLeadingCapitalTr(value: string | null | undefined): string {
  if (value == null || value.length === 0) return value ?? ''
  return value.replace(/\p{L}/u, letter => letter.toLocaleUpperCase('tr'))
}

/** Rich-text HTML içinde ilk görünen harfi büyük yapar (#6a6f496e). */
export function ensureLeadingCapitalRichText(html: string | null | undefined): string {
  if (!html) return html ?? ''
  let done = false
  return html.replace(/>([^<]+)/g, (match, text: string) => {
    if (done || !/\p{L}/u.test(text)) return match
    done = true
    return `>${text.replace(/\p{L}/u, letter => letter.toLocaleUpperCase('tr'))}`
  })
}

/** Türkçe diyakritikleri ASCII'ye katlayıp küçük harfe çevirir (Sistemde ara / Personel ara — cards #1791/#1794). */
export function foldTurkishForSearch(value: string | null | undefined): string {
  if (!value) return ''
  return value
    .replace(/[çÇ]/g, 'c')
    .replace(/[ğĞ]/g, 'g')
    .replace(/[ıİ]/g, 'i')
    .replace(/[öÖ]/g, 'o')
    .replace(/[şŞ]/g, 's')
    .replace(/[üÜ]/g, 'u')
    .toLocaleLowerCase('tr')
}

export function includesFoldedTr(haystack: string | null | undefined, needle: string): boolean {
  if (!needle) return true
  if (!haystack) return false
  return foldTurkishForSearch(haystack).includes(foldTurkishForSearch(needle))
}
