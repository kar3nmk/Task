import { useEffect, useState } from 'react'
import { fetchDashboardData } from '@/api/dashboardApi'
import type { DashboardResponse } from '@/types/dashboard'

export type SortKey = 'id' | 'name' | 'email' | 'company' | 'role' | 'signupDate'
export type SortDirection = 'asc' | 'desc'

export type DashboardQuery = {
  search: string
  page: number
  pageSize: number
  sortBy: SortKey
  sortDirection: SortDirection
}

const initialData: DashboardResponse = {
  items: [],
  total: 0,
}

export function useDashboardData(query: DashboardQuery) {
  const [data, setData] = useState<DashboardResponse>(initialData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    const timer = window.setTimeout(async () => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetchDashboardData(query, controller.signal)
        if (!controller.signal.aborted) {
          setData(response)
        }
      } catch (err) {
        if (
          err instanceof DOMException &&
          err.name === 'AbortError'
        ) {
          return
        }
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : 'Unknown error while loading data.',
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }, 300)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  return { data, loading, error }
}
