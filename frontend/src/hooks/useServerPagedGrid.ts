import { useCallback, useState } from 'react'
import type { GridFetchResult, GridQuery } from '../api/gridPaging'
import { useTrustedNetwork } from './useTrustedNetwork'

export function useServerPagedGrid() {
  const trustedNetwork = useTrustedNetwork()
  const [serverTotalCount, setServerTotalCount] = useState<number | null>(null)
  const [serverChipCounts, setServerChipCounts] = useState<Record<string, number> | null>(null)
  const serverPaged = trustedNetwork !== null

  const loadGrid = useCallback(async function loadGrid<T>(
    _fetchFull: () => Promise<T[]>,
    fetchGrid: (grid: GridQuery) => Promise<GridFetchResult<T>>,
    grid: GridQuery,
  ): Promise<T[]> {
    const result = await fetchGrid(grid)
    setServerTotalCount(result.serverPaged ? result.totalCount : null)
    setServerChipCounts(result.chipCounts)
    return result.items
  }, [])

  return {
    trustedNetwork,
    serverPaged,
    serverTotalCount,
    serverChipCounts,
    loadGrid,
  }
}
