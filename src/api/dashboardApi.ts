import { MOCK_USERS } from '@/data/mockUsers'
import type { DashboardResponse, UserRecord } from '@/types/dashboard'
import type { DashboardQuery } from '@/hooks/useDashboardData'

const NETWORK_DELAY_MS = 450
const ERROR_RATE = 0.1

function compareValues(
  left: string | number,
  right: string | number,
  direction: 'asc' | 'desc',
): number {
  const normalizedLeft = typeof left === 'string' ? left.toLowerCase() : left
  const normalizedRight = typeof right === 'string' ? right.toLowerCase() : right

  if (normalizedLeft < normalizedRight) {
    return direction === 'asc' ? -1 : 1
  }
  if (normalizedLeft > normalizedRight) {
    return direction === 'asc' ? 1 : -1
  }
  return 0
}

function filterAndSortUsers(query: DashboardQuery): UserRecord[] {
  const searchValue = query.search.trim().toLowerCase()
  const filtered = searchValue
    ? MOCK_USERS.filter((user) =>
        [user.name, user.email, user.company, user.role].some((field) =>
          field.toLowerCase().includes(searchValue),
        ),
      )
    : MOCK_USERS

  return [...filtered].sort((a, b) =>
    compareValues(a[query.sortBy], b[query.sortBy], query.sortDirection),
  )
}

export async function fetchDashboardData(
  query: DashboardQuery,
  signal?: AbortSignal,
): Promise<DashboardResponse> {
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, NETWORK_DELAY_MS + Math.random() * 400)
    if (!signal) {
      return
    }
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        reject(new DOMException('Request aborted', 'AbortError'))
      },
      { once: true },
    )
  })

  if (Math.random() < ERROR_RATE) {
    throw new Error('Temporary network error. Please retry.')
  }

  const sortedData = filterAndSortUsers(query)
  const start = (query.page - 1) * query.pageSize
  const items = sortedData.slice(start, start + query.pageSize)

  return {
    items,
    total: sortedData.length,
  }
}
