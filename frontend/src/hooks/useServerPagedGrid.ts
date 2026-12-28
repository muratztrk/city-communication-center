import { useCallback, useState } from 'react'
import type { GridFetchResult, GridQuery } from '../api/gridPaging'
import { useTrustedNetwork } from './useTrustedNetwork'

export function useServerPagedGrid() {
  const trustedNetwork = useTrustedNetwork()
  const [serverTotalCount, setServerTotalCount] = useState<number | null>(null)
  const [serverChipCounts, setServerChipCounts] = useState<Record<string, number> | null>(null)
  const serverPaged = trustedNetwork === false

  const loadGrid = useCallback(async function loadGrid<T>(
    fetchFull: () => Promise<T[]>,
    fetchGrid: (grid: GridQuery) => Promise<GridFetchResult<T>>,
    grid: GridQuery,
  ): Promise<T[]> {
    if (trustedNetwork !== false) {
      const items = await fetchFull()
      setServerTotalCount(null)
      setServerChipCounts(null)
      return items
    }
    const result = await fetchGrid(grid)
    setServerTotalCount(result.serverPaged ? result.totalCount : null)
    setServerChipCounts(result.chipCounts)
    return result.items
  }, [trustedNetwork])

  return {
    trustedNetwork,
    serverPaged,
    serverTotalCount,
    serverChipCounts,
    loadGrid,
  }
}
