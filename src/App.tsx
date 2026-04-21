import { memo, useMemo, useState } from 'react'
import {
  type DashboardQuery,
  type SortDirection,
  type SortKey,
  useDashboardData,
} from '@/hooks/useDashboardData'
import type { UserRecord } from '@/types/dashboard'

const PAGE_SIZE_OPTIONS = [5, 10, 20]

const SORT_LABELS: Record<SortKey, string> = {
  id: 'ID',
  name: 'Name',
  email: 'Email',
  company: 'Company',
  role: 'Role',
  signupDate: 'Signup date',
}

type ColumnConfig = {
  key: SortKey
  label: string
}

const COLUMNS: ColumnConfig[] = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'company', label: 'Company' },
  { key: 'role', label: 'Role' },
  { key: 'signupDate', label: 'Signup date' },
]

const DashboardRow = memo(function DashboardRow({ row }: { row: UserRecord }) {
  return (
    <tr>
      <th scope="row">{row.id}</th>
      <td data-label="Name">{row.name}</td>
      <td data-label="Email" className="cell-email" title={row.email}>
        {row.email}
      </td>
      <td data-label="Company">{row.company}</td>
      <td data-label="Role">{row.role}</td>
      <td data-label="Signup date">{row.signupDate}</td>
    </tr>
  )
})

const DashboardLoadingRow = memo(function DashboardLoadingRow() {
  return (
    <tr className="loading-row" aria-hidden="true">
      <th scope="row">
        <span className="skeleton skeleton--id" />
      </th>
      <td data-label="Name">
        <span className="skeleton" />
      </td>
      <td data-label="Email">
        <span className="skeleton" />
      </td>
      <td data-label="Company">
        <span className="skeleton" />
      </td>
      <td data-label="Role">
        <span className="skeleton skeleton--short" />
      </td>
      <td data-label="Signup date">
        <span className="skeleton skeleton--short" />
      </td>
    </tr>
  )
})

function App() {
  const [query, setQuery] = useState<DashboardQuery>({
    search: '',
    page: 1,
    pageSize: 10,
    sortBy: 'id',
    sortDirection: 'asc',
  })
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  const { data, loading, error } = useDashboardData(query)
  const totalPages = Math.max(1, Math.ceil(data.total / query.pageSize))
  const showInitialLoading = loading && data.items.length === 0
  const showOverlayLoading = loading && data.items.length > 0

  const activeSortText = useMemo(
    () =>
      `${SORT_LABELS[query.sortBy]} (${query.sortDirection === 'asc' ? 'ascending' : 'descending'})`,
    [query.sortBy, query.sortDirection],
  )

  const updateSort = (column: SortKey) => {
    setQuery((prev) => {
      const nextDirection: SortDirection =
        prev.sortBy === column && prev.sortDirection === 'asc' ? 'desc' : 'asc'
      return {
        ...prev,
        sortBy: column,
        sortDirection: nextDirection,
        page: 1,
      }
    })
  }

  return (
    <div className="app" data-theme={theme}>
      <header className="app__header">
        <div>
          <h1>React Dashboard</h1>
          <p className="app__lead">
            Interactive table with sorting, filtering and cancellable requests.
          </p>
        </div>
        <button
          type="button"
          className="theme-toggle"
          onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
        >
          {theme === 'light' ? 'Dark mode' : 'Light mode'}
        </button>
      </header>

      <main>
        <section className="controls" aria-label="Dashboard filters">
          <label className="field">
            <span>Search</span>
            <input
              type="search"
              value={query.search}
              onChange={(event) =>
                setQuery((prev) => ({ ...prev, search: event.target.value, page: 1 }))
              }
              placeholder="Search by name, email, company or role"
            />
          </label>

          <label className="field field--sm">
            <span>Rows per page</span>
            <select
              value={query.pageSize}
              onChange={(event) =>
                setQuery((prev) => ({
                  ...prev,
                  pageSize: Number(event.target.value),
                  page: 1,
                }))
              }
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </section>

        <p className="sr-only" aria-live="polite">
          Current sorting: {activeSortText}
        </p>

        {error ? (
          <div role="alert" className="status status--error">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setQuery((prev) => ({ ...prev }))}
              className="button-secondary"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="table-wrap" aria-busy={loading}>
            <table className="dashboard-table">
              <colgroup>
                <col style={{ width: '72px' }} />
                <col style={{ width: '18%' }} />
                <col style={{ width: '28%' }} />
                <col style={{ width: '20%' }} />
                <col style={{ width: '14%' }} />
                <col style={{ width: '20%' }} />
              </colgroup>
              <thead>
                <tr>
                  {COLUMNS.map((column) => {
                    const isActive = query.sortBy === column.key
                    const ariaSort = isActive
                      ? query.sortDirection === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                    return (
                      <th key={column.key} scope="col" aria-sort={ariaSort}>
                        <button
                          type="button"
                          className="sort-button"
                          onClick={() => updateSort(column.key)}
                          aria-label={`Sort by ${column.label}`}
                        >
                          {column.label}
                          <span
                            className={`sort-indicator ${isActive ? 'sort-indicator--visible' : ''}`}
                            aria-hidden="true"
                          >
                            {query.sortDirection === 'asc' ? '▲' : '▼'}
                          </span>
                        </button>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {showInitialLoading ? (
                  Array.from({ length: query.pageSize }, (_, index) => (
                    <DashboardLoadingRow key={`loading-${index}`} />
                  ))
                ) : data.items.length ? (
                  data.items.map((row) => <DashboardRow key={row.id} row={row} />)
                ) : (
                  <tr>
                    <td colSpan={COLUMNS.length}>
                      <div className="status">No data found for current filters.</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            {showOverlayLoading ? (
              <div className="table-loading-overlay" aria-hidden="true">
                Updating...
              </div>
            ) : null}
          </div>
        )}

        <nav className="pagination" aria-label="Pagination controls">
          <button
            type="button"
            onClick={() =>
              setQuery((prev) => ({ ...prev, page: Math.max(prev.page - 1, 1) }))
            }
            disabled={query.page === 1}
          >
            Previous
          </button>
          <p>
            Page <strong>{query.page}</strong> of <strong>{totalPages}</strong>
          </p>
          <button
            type="button"
            onClick={() =>
              setQuery((prev) => ({
                ...prev,
                page: Math.min(prev.page + 1, totalPages),
              }))
            }
            disabled={query.page >= totalPages}
          >
            Next
          </button>
        </nav>
      </main>
    </div>
  )
}

export default App
