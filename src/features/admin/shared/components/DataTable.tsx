import { useMemo, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Columns3, Download } from 'lucide-react'
import { cn } from '@/utils'
import { Button } from '@/components/ui/Button'
import { AdminEmptyState } from './AdminEmptyState'
import { Skeleton } from '@/components/ui/Skeleton'

export interface DataTableColumn<T> {
  id: string
  header: string
  accessor?: keyof T | ((row: T) => unknown)
  cell?: (row: T) => ReactNode
  sortable?: boolean
  hideable?: boolean
  className?: string
  minWidth?: number
}

export interface DataTableProps<T extends { id: string }> {
  columns: DataTableColumn<T>[]
  data: T[]
  loading?: boolean
  searchable?: boolean
  search?: string
  pageSize?: number
  selectable?: boolean
  selectedIds?: string[]
  onSelectionChange?: (ids: string[]) => void
  rowActions?: (row: T) => ReactNode
  emptyTitle?: string
  emptyDescription?: string
  exportFileName?: string
  stickyHeader?: boolean
  className?: string
}

function getValue<T>(row: T, column: DataTableColumn<T>): unknown {
  if (column.accessor == null) return undefined
  if (typeof column.accessor === 'function') return column.accessor(row)
  return row[column.accessor]
}

function toCsv<T extends { id: string }>(rows: T[], columns: DataTableColumn<T>[]) {
  const headers = columns.map((c) => c.header)
  const lines = rows.map((row) =>
    columns
      .map((col) => {
        const value = getValue(row, col)
        const text = value == null ? '' : String(value)
        return `"${text.replaceAll('"', '""')}"`
      })
      .join(','),
  )
  return [headers.join(','), ...lines].join('\n')
}

export function DataTable<T extends { id: string }>({
  columns,
  data,
  loading = false,
  search = '',
  pageSize = 10,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  rowActions,
  emptyTitle,
  emptyDescription,
  exportFileName = 'export.csv',
  stickyHeader = true,
  className,
}: DataTableProps<T>) {
  const [sortId, setSortId] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const [hidden, setHidden] = useState<string[]>([])
  const [colsOpen, setColsOpen] = useState(false)

  const visibleColumns = columns.filter((c) => !hidden.includes(c.id))

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return data
    return data.filter((row) =>
      columns.some((col) => {
        const value = getValue(row, col)
        return value != null && String(value).toLowerCase().includes(q)
      }),
    )
  }, [data, search, columns])

  const sorted = useMemo(() => {
    if (!sortId) return filtered
    const column = columns.find((c) => c.id === sortId)
    if (!column) return filtered
    const copy = [...filtered]
    copy.sort((a, b) => {
      const av = getValue(a, column)
      const bv = getValue(b, column)
      const as = av == null ? '' : String(av)
      const bs = bv == null ? '' : String(bv)
      const cmp = as.localeCompare(bs, undefined, { numeric: true, sensitivity: 'base' })
      return sortDir === 'asc' ? cmp : -cmp
    })
    return copy
  }, [filtered, sortId, sortDir, columns])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const allPageSelected =
    pageRows.length > 0 && pageRows.every((row) => selectedIds.includes(row.id))

  const toggleSort = (id: string) => {
    if (sortId === id) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortId(id)
      setSortDir('asc')
    }
  }

  const toggleAll = () => {
    if (!onSelectionChange) return
    if (allPageSelected) {
      const pageIds = new Set(pageRows.map((r) => r.id))
      onSelectionChange(selectedIds.filter((id) => !pageIds.has(id)))
    } else {
      const merged = new Set([...selectedIds, ...pageRows.map((r) => r.id)])
      onSelectionChange([...merged])
    }
  }

  const toggleOne = (id: string) => {
    if (!onSelectionChange) return
    onSelectionChange(
      selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id],
    )
  }

  const exportCsv = () => {
    const csv = toCsv(sorted, visibleColumns)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = exportFileName
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <div className="relative">
          <Button type="button" variant="outline" size="sm" onClick={() => setColsOpen((o) => !o)}>
            <Columns3 className="size-4" />
            Columns
          </Button>
          {colsOpen ? (
            <div className="absolute right-0 z-20 mt-1 w-48 rounded-md border border-border bg-surface p-2 shadow-lg">
              {columns
                .filter((c) => c.hideable !== false)
                .map((col) => (
                  <label key={col.id} className="flex items-center gap-2 px-2 py-1.5 text-sm">
                    <input
                      type="checkbox"
                      checked={!hidden.includes(col.id)}
                      onChange={() =>
                        setHidden((prev) =>
                          prev.includes(col.id) ? prev.filter((id) => id !== col.id) : [...prev, col.id],
                        )
                      }
                    />
                    {col.header}
                  </label>
                ))}
            </div>
          ) : null}
        </div>
        <Button type="button" variant="outline" size="sm" onClick={exportCsv}>
          <Download className="size-4" />
          Export CSV
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead
            className={cn(
              'bg-gray-50 text-xs tracking-wide text-text-muted uppercase',
              stickyHeader && 'sticky top-0 z-10',
            )}
          >
            <tr>
              {selectable ? (
                <th className="w-10 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={allPageSelected}
                    onChange={toggleAll}
                    aria-label="Select all rows on page"
                  />
                </th>
              ) : null}
              {visibleColumns.map((col) => (
                <th
                  key={col.id}
                  className={cn('px-3 py-3 font-semibold whitespace-nowrap', col.className)}
                  style={col.minWidth ? { minWidth: col.minWidth } : undefined}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 hover:text-text"
                      onClick={() => toggleSort(col.id)}
                    >
                      {col.header}
                      {sortId !== col.id ? (
                        <ArrowUpDown className="size-3.5" />
                      ) : sortDir === 'asc' ? (
                        <ArrowUp className="size-3.5" />
                      ) : (
                        <ArrowDown className="size-3.5" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
              {rowActions ? <th className="px-3 py-3 text-right">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-t border-border">
                  <td colSpan={visibleColumns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)} className="px-3 py-3">
                    <Skeleton className="h-8 w-full" />
                  </td>
                </tr>
              ))
            ) : pageRows.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)}>
                  <AdminEmptyState title={emptyTitle} description={emptyDescription} />
                </td>
              </tr>
            ) : (
              pageRows.map((row) => (
                <tr key={row.id} className="border-t border-border hover:bg-gray-50/80">
                  {selectable ? (
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(row.id)}
                        onChange={() => toggleOne(row.id)}
                        aria-label={`Select row ${row.id}`}
                      />
                    </td>
                  ) : null}
                  {visibleColumns.map((col) => (
                    <td
                      key={col.id}
                      className={cn('px-3 py-3 text-text', col.className)}
                      style={col.minWidth ? { minWidth: col.minWidth } : undefined}
                    >
                      {col.cell ? col.cell(row) : String(getValue(row, col) ?? '')}
                    </td>
                  ))}
                  {rowActions ? (
                    <td className="px-3 py-3 text-right whitespace-nowrap">{rowActions(row)}</td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-text-muted">
          Showing {(currentPage - 1) * pageSize + (pageRows.length ? 1 : 0)}–
          {Math.min(currentPage * pageSize, sorted.length)} of {sorted.length}
          {selectedIds.length ? ` · ${selectedIds.length} selected` : ''}
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-xs text-text-muted">
            Page {currentPage} / {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}

/** Styled alias used by feature tables */
export function AdminTable<T extends { id: string }>(props: DataTableProps<T>) {
  return <DataTable {...props} />
}
