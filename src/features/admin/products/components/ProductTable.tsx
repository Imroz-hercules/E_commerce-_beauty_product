import { Link } from 'react-router-dom'
import { Copy, Eye, Pencil, Trash2 } from 'lucide-react'
import type { AdminProduct } from '@/features/admin/shared/types'
import {
  AdminTable,
  StatusBadge,
  formatCurrency,
  formatDate,
  type DataTableColumn,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { productDetailsPath } from '@/constants'
import { imageService } from '@/services/media/imageService'

interface ProductTableProps {
  data: AdminProduct[]
  loading: boolean
  search: string
  selectedIds: string[]
  onSelectionChange: (ids: string[]) => void
  onDelete: (id: string) => void
  onDuplicate: (id: string) => void
  onToggleStatus: (product: AdminProduct) => void
}

export function ProductTable({
  data,
  loading,
  search,
  selectedIds,
  onSelectionChange,
  onDelete,
  onDuplicate,
  onToggleStatus,
}: ProductTableProps) {
  const columns: DataTableColumn<AdminProduct>[] = [
    {
      id: 'image',
      header: 'Image',
      hideable: false,
      cell: (row) => (
        <img
          src={imageService.resolveUrl(row.thumbnail)}
          alt=""
          className="size-10 rounded object-cover"
        />
      ),
    },
    {
      id: 'name',
      header: 'Name',
      accessor: 'name',
      sortable: true,
      minWidth: 180,
      cell: (row) => (
        <div>
          <p className="font-medium text-text">{row.name}</p>
          <p className="text-xs text-text-muted">{row.slug}</p>
        </div>
      ),
    },
    { id: 'brand', header: 'Brand', accessor: 'brand', sortable: true },
    { id: 'category', header: 'Category', accessor: 'category', sortable: true },
    { id: 'sku', header: 'SKU', accessor: 'sku', sortable: true },
    {
      id: 'stock',
      header: 'Stock',
      accessor: 'stock',
      sortable: true,
      cell: (row) => (
        <span className={row.stock <= row.lowStockThreshold ? 'font-medium text-warning' : ''}>
          {row.stock}
        </span>
      ),
    },
    {
      id: 'price',
      header: 'Price',
      accessor: 'price',
      sortable: true,
      cell: (row) => formatCurrency(row.price),
    },
    {
      id: 'status',
      header: 'Status',
      accessor: 'status',
      sortable: true,
      cell: (row) => (
        <button type="button" onClick={() => onToggleStatus(row)} className="cursor-pointer">
          <StatusBadge status={row.status} />
        </button>
      ),
    },
    {
      id: 'featured',
      header: 'Featured',
      accessor: 'featured',
      sortable: true,
      cell: (row) => (row.featured ? 'Yes' : 'No'),
    },
    {
      id: 'createdAt',
      header: 'Created Date',
      accessor: 'createdAt',
      sortable: true,
      cell: (row) => formatDate(row.createdAt),
    },
  ]

  return (
    <AdminTable
      columns={columns}
      data={data}
      loading={loading}
      search={search}
      selectable
      selectedIds={selectedIds}
      onSelectionChange={onSelectionChange}
      exportFileName="products.csv"
      rowActions={(row) => (
        <div className="inline-flex items-center gap-1">
          <Link
            to={`/admin/products/${row.id}/edit`}
            className="inline-flex size-8 items-center justify-center rounded-md text-text-muted hover:bg-gray-100 hover:text-text"
            aria-label={`Edit ${row.name}`}
          >
            <Pencil className="size-4" />
          </Link>
          <Link
            to={productDetailsPath(row.slug)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex size-8 items-center justify-center rounded-md text-text-muted hover:bg-gray-100 hover:text-text"
            aria-label={`Preview ${row.name}`}
          >
            <Eye className="size-4" />
          </Link>
          <Button type="button" variant="ghost" size="sm" aria-label="Duplicate" onClick={() => onDuplicate(row.id)}>
            <Copy className="size-4" />
          </Button>
          <Button type="button" variant="ghost" size="sm" aria-label="Delete" onClick={() => onDelete(row.id)}>
            <Trash2 className="size-4 text-danger" />
          </Button>
        </div>
      )}
    />
  )
}
