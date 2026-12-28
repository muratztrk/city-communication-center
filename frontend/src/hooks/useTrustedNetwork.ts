import { useEffect, useState } from 'react'
import { resolveTrustedNetwork } from '../api/gridPaging'

export function useTrustedNetwork(): boolean | null {
  const [trusted, setTrusted] = useState<boolean | null>(null)

  useEffect(() => {
    let cancelled = false
    void resolveTrustedNetwork().then(value => {
      if (!cancelled) setTrusted(value)
    })
    return () => { cancelled = true }
  }, [])

  return trusted
}
