import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { fetchDashboardData } from '@/api/dashboardApi'
import type { DashboardQuery } from '@/hooks/useDashboardData'

const baseQuery: DashboardQuery = {
  search: '',
  page: 1,
  pageSize: 10,
  sortBy: 'id',
  sortDirection: 'asc',
}

describe('fetchDashboardData', () => {
  beforeEach(() => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns paginated rows', async () => {
    const result = await fetchDashboardData(baseQuery)
    expect(result.items).toHaveLength(10)
    expect(result.total).toBeGreaterThan(100)
    expect(result.items[0]?.id).toBe(1)
  })

  it('supports sorting and search', async () => {
    const result = await fetchDashboardData({
      ...baseQuery,
      search: 'manager',
      sortBy: 'name',
      sortDirection: 'desc',
      pageSize: 20,
    })

    expect(result.items.length).toBeGreaterThan(0)
    expect(result.items[0]?.name).toBeTruthy()
    expect(result.items.every((row) => row.role.toLowerCase().includes('manager'))).toBe(true)
  })

  it('cancels in-flight request with AbortController', async () => {
    const controller = new AbortController()
    const promise = fetchDashboardData(baseQuery, controller.signal)
    controller.abort()
    await expect(promise).rejects.toThrowError(/aborted/i)
  })
})
