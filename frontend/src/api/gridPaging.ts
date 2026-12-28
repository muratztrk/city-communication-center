import { getTenantLoginContext } from './auth'

export type GridQuery = {
  page: number
  pageSize: number
  search?: string
  sortKey?: string | null
  sortDir?: string | null
  filters?: Record<string, string>
  view?: string
  from?: string
  to?: string
  addressSearch?: string
  flow?: string
  gridMode?: string
  overdueOnly?: boolean
  kind?: string
  channel?: string
  userId?: string
  taskType?: string
  excludeCitizen?: boolean
}

export type GridPage<T> = {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
  chipCounts?: Record<string, number> | null
}

export type GridFetchResult<T> = {
  items: T[]
  totalCount: number
  chipCounts: Record<string, number> | null
  serverPaged: boolean
}

let trustedNetworkPromise: Promise<boolean> | null = null

export function resetTrustedNetworkCache() {
  trustedNetworkPromise = null
}

export function resolveTrustedNetwork(): Promise<boolean> {
  if (!trustedNetworkPromise) {
    trustedNetworkPromise = getTenantLoginContext()
      .then(context => context.isTrustedNetwork !== false)
      .catch(() => true)
  }
  return trustedNetworkPromise
}

export function appendGridQuery(params: URLSearchParams, grid?: GridQuery | null) {
  if (!grid) return
  params.set('page', String(grid.page))
  params.set('pageSize', String(grid.pageSize))
  if (grid.search?.trim()) params.set('search', grid.search.trim())
  if (grid.sortKey) params.set('sortKey', grid.sortKey)
  if (grid.sortDir) params.set('sortDir', grid.sortDir)
  if (grid.filters && Object.keys(grid.filters).length > 0) params.set('filters', JSON.stringify(grid.filters))
  if (grid.view) params.set('view', grid.view)
  if (grid.from) params.set('from', grid.from)
  if (grid.to) params.set('to', grid.to)
  if (grid.addressSearch?.trim()) params.set('addressSearch', grid.addressSearch.trim())
  if (grid.flow) params.set('flow', grid.flow)
  if (grid.gridMode) params.set('gridMode', grid.gridMode)
  if (grid.overdueOnly) params.set('overdueOnly', 'true')
  if (grid.kind) params.set('kind', grid.kind)
  if (grid.channel) params.set('channel', grid.channel)
  if (grid.userId) params.set('userId', grid.userId)
  if (grid.taskType) params.set('taskType', grid.taskType)
  if (grid.excludeCitizen) params.set('excludeCitizen', 'true')
}

export function unwrapGridResponse<T>(data: unknown): GridFetchResult<T> {
  if (Array.isArray(data)) {
    return { items: data as T[], totalCount: data.length, chipCounts: null, serverPaged: false }
  }
  const page = data as GridPage<T>
  return {
    items: page.items ?? [],
    totalCount: page.totalCount ?? 0,
    chipCounts: page.chipCounts ?? null,
    serverPaged: true,
  }
}

export async function gridQueryForCurrentNetwork(
  page: number,
  pageSize: number,
  extra?: Omit<GridQuery, 'page' | 'pageSize'>,
): Promise<GridQuery | undefined> {
  const trusted = await resolveTrustedNetwork()
  if (trusted) return undefined
  return { page, pageSize, ...extra }
}
