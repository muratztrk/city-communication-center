import { MunicipalitySeal } from './MunicipalitySeal'
import { useTenantTheme } from '../../context/ThemeContext'
import { isModuleUsable } from '../../lib/licenseModules'

/** Kurum içi T- talep numarasının solundaki kurum logosu. */
export function InternalRequestNumberMark({ number }: { number: string }) {
  const { appearance } = useTenantTheme()
  if (!isModuleUsable('internal')) return null
  if (!/^T-\d/.test(number.trim())) return null
  return (
    <MunicipalitySeal
      bare
      src={appearance.logoUrl}
      alt=""
      className="internal-request-number-mark size-[1.2rem] shrink-0 rounded-[2px] object-contain"
    />
  )
}
