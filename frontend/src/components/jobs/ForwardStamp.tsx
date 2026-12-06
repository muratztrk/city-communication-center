import { DateTimeText } from '../ui/date-time-text'

/** Kişi, alt satırında "gg.aa.yyyy • ss:dd". */
export function ForwardStamp({ person, at, locale }: { person: string | null; at: string | null; locale: string }) {
  if (!person && !at) return <>—</>
  return (
    <span className="inline-flex flex-col">
      {person ? <span>{person}</span> : null}
      {at ? <span className="whitespace-nowrap"><DateTimeText value={at} locale={locale} /></span> : null}
    </span>
  )
}
