import { useCallback, useEffect, useState } from 'react'
import { Eye } from 'lucide-react'
import {
  AdminPage,
  AdminCard,
  AdminToolbar,
  AdminDrawer,
  AdminTable,
  StatusBadge,
  formatCurrency,
  formatDate,
  formatDateTime,
  type DataTableColumn,
  type AdminCustomer,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants'
import { customerService } from '../services/customerService'

export function CustomersPage() {
  const [items, setItems] = useState<AdminCustomer[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [detail, setDetail] = useState<AdminCustomer | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setItems(await customerService.list())
    setLoading(false)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refresh])

  const columns: DataTableColumn<AdminCustomer>[] = [
    {
      id: 'name',
      header: 'Customer',
      accessor: (row) => `${row.firstName} ${row.lastName}`,
      sortable: true,
      cell: (row) => (
        <div className="flex items-center gap-3">
          <img src={row.avatar} alt="" className="size-9 rounded-full object-cover" />
          <div>
            <p className="font-medium">
              {row.firstName} {row.lastName}
            </p>
            <p className="text-xs text-text-muted">{row.email}</p>
          </div>
        </div>
      ),
    },
    { id: 'city', header: 'City', accessor: 'city', sortable: true },
    { id: 'orders', header: 'Orders', accessor: 'totalOrders', sortable: true },
    {
      id: 'spend',
      header: 'Lifetime spend',
      accessor: 'lifetimeSpend',
      sortable: true,
      cell: (row) => formatCurrency(row.lifetimeSpend),
    },
    {
      id: 'joined',
      header: 'Joined',
      accessor: 'joinedDate',
      sortable: true,
      cell: (row) => formatDate(row.joinedDate),
    },
    {
      id: 'lastLogin',
      header: 'Last login',
      accessor: 'lastLogin',
      sortable: true,
      cell: (row) => formatDateTime(row.lastLogin),
    },
    {
      id: 'status',
      header: 'Status',
      accessor: 'status',
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
  ]

  return (
    <AdminPage
      title="Customers"
      description="View customer accounts and purchase history totals."
      breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Customers' }]}
    >
      <AdminCard padding={false}>
        <div className="space-y-4 p-4 sm:p-5">
          <AdminToolbar search={search} onSearchChange={setSearch} searchPlaceholder="Search customers…" />
          <AdminTable
            columns={columns}
            data={items}
            loading={loading}
            search={search}
            exportFileName="customers.csv"
            rowActions={(row) => (
              <Button type="button" variant="ghost" size="sm" aria-label="View" onClick={() => setDetail(row)}>
                <Eye className="size-4" />
              </Button>
            )}
          />
        </div>
      </AdminCard>

      <AdminDrawer open={Boolean(detail)} onClose={() => setDetail(null)} title="Customer details">
        {detail ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src={detail.avatar} alt="" className="size-14 rounded-full object-cover" />
              <div>
                <p className="font-display text-lg font-semibold">
                  {detail.firstName} {detail.lastName}
                </p>
                <StatusBadge status={detail.status} />
              </div>
            </div>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-text-muted">Email</dt>
                <dd>{detail.email}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Mobile</dt>
                <dd>{detail.mobile}</dd>
              </div>
              <div>
                <dt className="text-text-muted">City</dt>
                <dd>{detail.city}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Total orders</dt>
                <dd>{detail.totalOrders}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Lifetime spend</dt>
                <dd>{formatCurrency(detail.lifetimeSpend)}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Joined</dt>
                <dd>{formatDate(detail.joinedDate)}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Last login</dt>
                <dd>{formatDateTime(detail.lastLogin)}</dd>
              </div>
            </dl>
          </div>
        ) : null}
      </AdminDrawer>
    </AdminPage>
  )
}
