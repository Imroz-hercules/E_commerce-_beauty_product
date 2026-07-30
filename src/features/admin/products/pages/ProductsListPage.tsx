import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Trash2 } from 'lucide-react'
import {
  AdminPage,
  AdminCard,
  AdminToolbar,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { DeleteDialog } from '@/components/feedback/DeleteDialog'
import { toast } from '@/store'
import { ROUTES } from '@/constants'
import { useProducts } from '../hooks/useProducts'
import { productService } from '../services/productService'
import { ProductTable } from '../components/ProductTable'
import type { AdminProduct, ProductStatus } from '@/features/admin/shared/types'

export function ProductsListPage() {
  const { items, loading, refresh } = useProducts()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [bulkOpen, setBulkOpen] = useState(false)

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return items
    return items.filter((p) => p.status === statusFilter)
  }, [items, statusFilter])

  const handleDelete = async () => {
    if (!deleteId) return
    await productService.remove(deleteId)
    setDeleteId(null)
    toast({ title: 'Product deleted', variant: 'success' })
    await refresh()
  }

  const handleBulkDelete = async () => {
    await productService.removeMany(selectedIds)
    setSelectedIds([])
    setBulkOpen(false)
    toast({ title: 'Products deleted', variant: 'success' })
    await refresh()
  }

  const handleDuplicate = async (id: string) => {
    await productService.duplicate(id)
    toast({ title: 'Product duplicated', variant: 'success' })
    await refresh()
  }

  const handleToggleStatus = async (product: AdminProduct) => {
    const next: ProductStatus = product.status === 'active' ? 'draft' : 'active'
    await productService.toggleStatus(product.id, next)
    toast({ title: `Status set to ${next}`, variant: 'success' })
    await refresh()
  }

  return (
    <AdminPage
      title="Products"
      description="Add and manage cosmetic products shown in your showcase."
      breadcrumbs={[
        { label: 'Admin', href: ROUTES.ADMIN_DASHBOARD },
        { label: 'Products' },
      ]}
      actions={
        <Link
          to={ROUTES.ADMIN_PRODUCT_NEW}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover"
        >
          <Plus className="size-4" /> Add product
        </Link>
      }
    >
      <AdminCard padding={false}>
        <div className="space-y-4 p-4 sm:p-5">
          <AdminToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search products…"
            filters={
              <select
                className="h-10 rounded-md border border-border bg-surface px-3 text-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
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
          <ProductTable
            data={filtered}
            loading={loading}
            search={search}
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            onDelete={setDeleteId}
            onDuplicate={(id) => void handleDuplicate(id)}
            onToggleStatus={(p) => void handleToggleStatus(p)}
          />
        </div>
      </AdminCard>

      <DeleteDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => void handleDelete()}
        title="Delete product"
        description="This will permanently remove the product from your catalog."
      />
      <DeleteDialog
        isOpen={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onConfirm={() => void handleBulkDelete()}
        title="Bulk delete products"
        description={`Delete ${selectedIds.length} selected products?`}
      />
    </AdminPage>
  )
}
