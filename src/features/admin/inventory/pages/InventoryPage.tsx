import { useCallback, useEffect, useMemo, useState } from 'react'
import { SlidersHorizontal, Trash2 } from 'lucide-react'
import {
  AdminPage,
  AdminCard,
  AdminToolbar,
  AdminDrawer,
  AdminTable,
  StatusBadge,
  formatDateTime,
  type DataTableColumn,
  type InventoryRow,
  type StockHistoryEntry,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { DeleteDialog } from '@/components/feedback/DeleteDialog'
import { toast } from '@/store'
import { ROUTES } from '@/constants'
import { inventoryService } from '../services/inventoryService'

type StockFilter = 'all' | 'low_stock' | 'out_of_stock'

export function InventoryPage() {
  const [items, setItems] = useState<InventoryRow[]>([])
  const [history, setHistory] = useState<StockHistoryEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<StockFilter>('all')
  const [adjusting, setAdjusting] = useState<InventoryRow | null>(null)
  const [delta, setDelta] = useState('0')
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [selectedHistoryIds, setSelectedHistoryIds] = useState<string[]>([])
  const [deleteRow, setDeleteRow] = useState<InventoryRow | null>(null)
  const [deleteHistoryRow, setDeleteHistoryRow] = useState<StockHistoryEntry | null>(null)
  const [bulkOpen, setBulkOpen] = useState(false)
  const [historyBulkOpen, setHistoryBulkOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [rows, hist] = await Promise.all([
        inventoryService.list(),
        inventoryService.listHistory(),
      ])
      setItems(rows)
      setHistory(hist)
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Failed to load inventory',
        variant: 'danger',
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refresh])

  const filtered = useMemo(() => {
    if (filter === 'all') return items
    return items.filter((row) => row.status === filter)
  }, [items, filter])

  const selectedProductIds = useMemo(
    () =>
      filtered
        .filter((row) => selectedIds.includes(row.id))
        .map((row) => row.productId),
    [filtered, selectedIds],
  )

  const openAdjust = (row: InventoryRow) => {
    setAdjusting(row)
    setDelta('0')
    setReason('')
  }

  const handleAdjust = async () => {
    if (!adjusting) return
    const value = Number(delta)
    if (!Number.isFinite(value) || value === 0) {
      toast({ title: 'Enter a non-zero stock change', variant: 'danger' })
      return
    }
    if (!reason.trim()) {
      toast({ title: 'Reason is required', variant: 'danger' })
      return
    }
    setSaving(true)
    try {
      await inventoryService.adjustStock(adjusting.productId, value, reason.trim())
      toast({ title: 'Stock updated', variant: 'success' })
      setAdjusting(null)
      await refresh()
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Adjust failed',
        variant: 'danger',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteRow) return
    setDeleting(true)
    try {
      await inventoryService.remove(deleteRow.productId)
      setDeleteRow(null)
      setSelectedIds((ids) => ids.filter((id) => id !== deleteRow.id))
      toast({ title: 'Inventory record deleted', variant: 'success' })
      await refresh()
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Delete failed',
        variant: 'danger',
      })
    } finally {
      setDeleting(false)
    }
  }

  const handleBulkDelete = async () => {
    if (!selectedProductIds.length) return
    setDeleting(true)
    try {
      const deleted = await inventoryService.removeMany(selectedProductIds)
      setBulkOpen(false)
      setSelectedIds([])
      toast({ title: `${deleted} inventory record(s) deleted`, variant: 'success' })
      await refresh()
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Bulk delete failed',
        variant: 'danger',
      })
    } finally {
      setDeleting(false)
    }
  }

  const handleDeleteHistory = async () => {
    if (!deleteHistoryRow) return
    setDeleting(true)
    try {
      await inventoryService.removeHistory(deleteHistoryRow.id)
      setDeleteHistoryRow(null)
      setSelectedHistoryIds((ids) => ids.filter((id) => id !== deleteHistoryRow.id))
      toast({ title: 'Stock history deleted', variant: 'success' })
      await refresh()
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Delete failed',
        variant: 'danger',
      })
    } finally {
      setDeleting(false)
    }
  }

  const handleBulkDeleteHistory = async () => {
    if (!selectedHistoryIds.length) return
    setDeleting(true)
    try {
      const deleted = await inventoryService.removeHistoryMany(selectedHistoryIds)
      setHistoryBulkOpen(false)
      setSelectedHistoryIds([])
      toast({ title: `${deleted} stock history record(s) deleted`, variant: 'success' })
      await refresh()
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Bulk delete failed',
        variant: 'danger',
      })
    } finally {
      setDeleting(false)
    }
  }

  const columns: DataTableColumn<InventoryRow>[] = [
    {
      id: 'product',
      header: 'Product',
      accessor: 'productName',
      sortable: true,
      cell: (row) => (
        <div>
          <p className="font-medium">{row.productName}</p>
          <p className="text-xs text-text-muted">{row.sku}</p>
        </div>
      ),
    },
    { id: 'stock', header: 'Stock', accessor: 'stock', sortable: true },
    { id: 'reserved', header: 'Reserved', accessor: 'reserved', sortable: true },
    { id: 'available', header: 'Available', accessor: 'available', sortable: true },
    { id: 'threshold', header: 'Low threshold', accessor: 'lowStockThreshold', sortable: true },
    {
      id: 'status',
      header: 'Status',
      accessor: 'status',
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: 'updatedAt',
      header: 'Updated',
      accessor: 'updatedAt',
      sortable: true,
      cell: (row) => formatDateTime(row.updatedAt),
    },
  ]

  const historyColumns: DataTableColumn<StockHistoryEntry>[] = [
    {
      id: 'product',
      header: 'Product',
      accessor: 'productName',
      sortable: true,
    },
    {
      id: 'delta',
      header: 'Change',
      accessor: 'delta',
      sortable: true,
      cell: (row) => (
        <span className={row.delta >= 0 ? 'text-success' : 'text-danger'}>
          {row.delta >= 0 ? `+${row.delta}` : row.delta}
        </span>
      ),
    },
    { id: 'reason', header: 'Reason', accessor: 'reason' },
    { id: 'by', header: 'By', accessor: 'createdBy' },
    {
      id: 'at',
      header: 'When',
      accessor: 'createdAt',
      sortable: true,
      cell: (row) => formatDateTime(row.createdAt),
    },
  ]

  return (
    <AdminPage
      title="Inventory"
      description="Monitor stock levels and apply adjustments."
      breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Inventory' }]}
    >
      <AdminCard padding={false}>
        <div className="space-y-4 p-4 sm:p-5">
          <AdminToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search inventory…"
            filters={
              <select
                className="h-10 rounded-md border border-border bg-surface px-3 text-sm"
                value={filter}
                onChange={(e) => setFilter(e.target.value as StockFilter)}
                aria-label="Filter by stock status"
              >
                <option value="all">All stock</option>
                <option value="low_stock">Low stock</option>
                <option value="out_of_stock">Out of stock</option>
              </select>
            }
            actions={
              selectedIds.length > 0 ? (
                <Button type="button" variant="danger" size="sm" onClick={() => setBulkOpen(true)}>
                  <Trash2 className="size-4" /> Bulk delete ({selectedIds.length})
                </Button>
              ) : null
            }
          />
          <AdminTable
            columns={columns}
            data={filtered}
            loading={loading}
            search={search}
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            exportFileName="inventory.csv"
            rowActions={(row) => (
              <div className="inline-flex gap-1">
                <Button type="button" variant="outline" size="sm" onClick={() => openAdjust(row)}>
                  <SlidersHorizontal className="size-4" /> Adjust
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Delete inventory"
                  onClick={() => setDeleteRow(row)}
                >
                  <Trash2 className="size-4 text-danger" />
                </Button>
              </div>
            )}
          />
        </div>
      </AdminCard>

      <AdminCard padding={false}>
        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-text">Stock history</h2>
              <p className="text-sm text-text-muted">Recent adjustments and fulfillments</p>
            </div>
            {selectedHistoryIds.length > 0 ? (
              <Button type="button" variant="danger" size="sm" onClick={() => setHistoryBulkOpen(true)}>
                <Trash2 className="size-4" /> Bulk delete ({selectedHistoryIds.length})
              </Button>
            ) : null}
          </div>
          <AdminTable
            columns={historyColumns}
            data={history}
            loading={loading}
            pageSize={8}
            selectable
            selectedIds={selectedHistoryIds}
            onSelectionChange={setSelectedHistoryIds}
            exportFileName="stock-history.csv"
            rowActions={(row) => (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Delete stock history"
                onClick={() => setDeleteHistoryRow(row)}
              >
                <Trash2 className="size-4 text-danger" />
              </Button>
            )}
          />
        </div>
      </AdminCard>

      <AdminDrawer
        open={Boolean(adjusting)}
        onClose={() => setAdjusting(null)}
        title={adjusting ? `Adjust — ${adjusting.productName}` : 'Adjust stock'}
        footer={
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setAdjusting(null)}>
              Cancel
            </Button>
            <Button type="button" onClick={() => void handleAdjust()} disabled={saving}>
              {saving ? 'Saving…' : 'Apply'}
            </Button>
          </div>
        }
      >
        {adjusting ? (
          <div className="space-y-3">
            <p className="text-sm text-text-muted">
              Current stock: <span className="font-medium text-text">{adjusting.stock}</span> · Available:{' '}
              <span className="font-medium text-text">{adjusting.available}</span>
            </p>
            <Input
              label="Stock change (+/−)"
              type="number"
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
            />
            <Textarea
              label="Reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Purchase order, damage, recount…"
            />
          </div>
        ) : null}
      </AdminDrawer>

      <DeleteDialog
        isOpen={Boolean(deleteRow)}
        onClose={() => !deleting && setDeleteRow(null)}
        onConfirm={() => void handleDelete()}
        title="Delete inventory record"
        description={
          deleteRow
            ? `Remove stock tracking for “${deleteRow.productName}”? Reserved stock must be 0.`
            : 'Remove this inventory record?'
        }
      />
      <DeleteDialog
        isOpen={bulkOpen}
        onClose={() => !deleting && setBulkOpen(false)}
        onConfirm={() => void handleBulkDelete()}
        title="Bulk delete inventory"
        description={`Delete ${selectedIds.length} selected inventory record${selectedIds.length === 1 ? '' : 's'}? Items with reserved stock cannot be deleted.`}
      />
      <DeleteDialog
        isOpen={Boolean(deleteHistoryRow)}
        onClose={() => !deleting && setDeleteHistoryRow(null)}
        onConfirm={() => void handleDeleteHistory()}
        title="Delete stock history"
        description={
          deleteHistoryRow
            ? `Remove this history entry for “${deleteHistoryRow.productName || 'product'}”?`
            : 'Remove this stock history entry?'
        }
      />
      <DeleteDialog
        isOpen={historyBulkOpen}
        onClose={() => !deleting && setHistoryBulkOpen(false)}
        onConfirm={() => void handleBulkDeleteHistory()}
        title="Bulk delete stock history"
        description={`Delete ${selectedHistoryIds.length} selected history record${selectedHistoryIds.length === 1 ? '' : 's'}?`}
      />
    </AdminPage>
  )
}
