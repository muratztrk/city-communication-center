import { DateTimeText } from '../ui/date-time-text'

/** Kişi + "gg.aa.yyyy • ss:dd" satırı. */
export function ForwardStamp({ person, at, locale }: { person: string | null; at: string | null; locale: string }) {
  if (!person && !at) return <>—</>
  return (
    <span>
      {person}
      {person && at ? ' ' : null}
      {at ? <DateTimeText value={at} locale={locale} /> : null}
    </span>
  )
}
