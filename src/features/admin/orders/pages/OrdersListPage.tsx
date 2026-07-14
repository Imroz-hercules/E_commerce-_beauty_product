import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import {
  AdminPage,
  AdminCard,
  AdminToolbar,
  AdminTable,
  StatusBadge,
  formatCurrency,
  formatDateTime,
  type DataTableColumn,
  type AdminOrder,
  type OrderStatus,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants'
import { orderService } from '../services/orderService'

export function OrdersListPage() {
  const [items, setItems] = useState<AdminOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all')

  const refresh = useCallback(async () => {
    setLoading(true)
    setItems(await orderService.list())
    setLoading(false)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refresh])

  const filtered =
    statusFilter === 'all' ? items : items.filter((o) => o.status === statusFilter)

  const columns: DataTableColumn<AdminOrder>[] = [
    {
      id: 'orderNumber',
      header: 'Order',
      accessor: 'orderNumber',
      sortable: true,
      cell: (row) => (
        <Link to={`/admin/orders/${row.id}`} className="font-medium text-primary hover:underline">
          {row.orderNumber}
        </Link>
      ),
    },
    {
      id: 'customer',
      header: 'Customer',
      accessor: 'customerName',
      sortable: true,
      cell: (row) => (
        <div>
          <p className="font-medium">{row.customerName}</p>
          <p className="text-xs text-text-muted">{row.customerEmail}</p>
        </div>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      accessor: 'status',
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: 'items',
      header: 'Items',
      accessor: (row) => row.items.reduce((sum, i) => sum + i.quantity, 0),
      sortable: true,
    },
    {
      id: 'total',
      header: 'Total',
      accessor: 'total',
      sortable: true,
      cell: (row) => formatCurrency(row.total),
    },
    { id: 'payment', header: 'Payment', accessor: 'paymentMethod', sortable: true },
    {
      id: 'createdAt',
      header: 'Placed',
      accessor: 'createdAt',
      sortable: true,
      cell: (row) => formatDateTime(row.createdAt),
    },
  ]

  return (
    <AdminPage
      title="Orders"
      description="Track and fulfill customer orders."
      breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Orders' }]}
    >
      <AdminCard padding={false}>
        <div className="space-y-4 p-4 sm:p-5">
          <AdminToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search orders…"
            filters={
              <select
                className="h-10 rounded-md border border-border bg-surface px-3 text-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="packed">Packed</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
                <option value="returned">Returned</option>
                <option value="refunded">Refunded</option>
              </select>
            }
          />
          <AdminTable
            columns={columns}
            data={filtered}
            loading={loading}
            search={search}
            exportFileName="orders.csv"
            rowActions={(row) => (
              <Link to={`/admin/orders/${row.id}`}>
                <Button type="button" variant="ghost" size="sm" aria-label="View order">
                  <Eye className="size-4" />
                </Button>
              </Link>
            )}
          />
        </div>
      </AdminCard>
    </AdminPage>
  )
}
