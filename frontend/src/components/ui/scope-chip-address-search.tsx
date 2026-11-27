import { Search, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

type ScopeChipAddressSearchProps = {
  value: string
  onChange: (value: string) => void
}

export function ScopeChipAddressSearch({ value, onChange }: ScopeChipAddressSearchProps) {
  const { t } = useTranslation()
  return (
    <div className="scope-chip-search-wrap">
      <Search className="scope-chip-search-icon size-3 shrink-0 text-slate-400" aria-hidden="true" />
      <input
        type="text"
        className="scope-chip-search-input scope-chip-search-input--address"
        placeholder={t('filters.addressSearch', 'Adres Ara...')}
        aria-label={t('filters.addressSearch', 'Adres Ara...')}
        value={value}
        onChange={event => onChange(event.target.value)}
      />
      {value ? (
        <button type="button" onClick={() => onChange('')} className="scope-chip-search-clear shrink-0 font-extrabold transition-colors" aria-label={t('common.clear', 'Temizle')}>
          <X className="size-3.5" strokeWidth={3} />
        </button>
      ) : null}
    </div>
  )
}
