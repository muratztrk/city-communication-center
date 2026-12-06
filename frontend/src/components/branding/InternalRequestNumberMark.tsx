import { MunicipalitySeal } from './MunicipalitySeal'
import { useTenantTheme } from '../../context/ThemeContext'
import { isModuleUsable } from '../../lib/licenseModules'

/** Kurum içi T- talep numarasının solundaki kurum logosu.
 *  Logo dosyası yatay (mühür + yazı) olabilir; kare kutuda sol taraftaki mühür kırpılarak gösterilir. */
export function InternalRequestNumberMark({ number }: { number: string }) {
  const { appearance } = useTenantTheme()
  if (!isModuleUsable('internal')) return null
  if (!/^T-\d/.test(number.trim())) return null
  const src = appearance.popupLogoUrl?.trim() || appearance.logoUrl
  return (
    <MunicipalitySeal
      bare
      src={src}
      alt=""
      className="internal-request-number-mark size-3.5 shrink-0 rounded-full object-cover object-left"
    />
  )
}
