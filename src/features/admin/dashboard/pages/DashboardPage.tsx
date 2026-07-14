import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Package,
  ShoppingCart,
  Tags,
  Users,
  Percent,
  Image as ImageIcon,
  Plus,
  AlertTriangle,
} from 'lucide-react'
import {
  AdminPage,
  AdminCard,
  StatCard,
  AdminLineChart,
  AdminBarChart,
  AdminPieChart,
  StatusBadge,
  formatCurrency,
  formatDateTime,
} from '@/features/admin/shared'
import { Spinner } from '@/components/ui/Spinner'
import { ROUTES } from '@/constants'
import { reportsApi } from '@/api'
import { QUERY_KEYS } from '@/api/queryKeys'
import type { OrderStatus } from '@/features/admin/shared/types'

const quickActions = [
  { label: 'Add product', href: '/admin/products/new', icon: Plus },
  { label: 'Orders', href: ROUTES.ADMIN_ORDERS, icon: ShoppingCart },
  { label: 'Products', href: ROUTES.ADMIN_PRODUCTS, icon: Package },
  { label: 'Categories', href: ROUTES.ADMIN_CATEGORIES, icon: Tags },
  { label: 'Customers', href: ROUTES.ADMIN_CUSTOMERS, icon: Users },
  { label: 'Coupons', href: ROUTES.ADMIN_COUPONS, icon: Percent },
  { label: 'Banners', href: ROUTES.ADMIN_BANNERS, icon: ImageIcon },
]

function asPoints(value: unknown): Array<{ label: string; value: number }> {
  if (!Array.isArray(value)) return []
  return value.map((item, index) => {
    const row = item as Record<string, unknown>
    return {
      label: String(row.label ?? row.name ?? row.day ?? row.period ?? index),
      value: Number(row.value ?? row.total ?? row.revenue ?? row.orders ?? row.count ?? 0),
    }
  })
}

function asNamed(value: unknown): Array<{ name: string; value: number }> {
  if (!Array.isArray(value)) return []
  return value.map((item) => {
    const row = item as Record<string, unknown>
    return {
      name: String(row.name ?? row.label ?? 'Item'),
      value: Number(row.value ?? row.total ?? row.count ?? 0),
    }
  })
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-[240px] items-center justify-center rounded-md border border-dashed border-border text-sm text-text-muted">
      {message}
    </div>
  )
}

export function DashboardPage() {
  const dashboardQuery = useQuery({
    queryKey: QUERY_KEYS.reports.dashboard(),
    queryFn: () => reportsApi.dashboard(),
  })

  const data = dashboardQuery.data ?? {}
  const currency = String(data.currency ?? 'INR')

  const stats = [
    {
      id: 'revenue',
      label: 'Revenue',
      value: formatCurrency(Number(data.revenue ?? 0), currency),
      change: data.cancelled_orders
        ? `${Number(data.cancelled_orders)} cancelled`
        : 'Live from orders',
      trend: 'flat' as const,
    },
    {
      id: 'orders',
      label: 'Orders',
      value: String(Number(data.orders ?? 0)),
      change: 'All time',
      trend: 'flat' as const,
    },
    {
      id: 'customers',
      label: 'Customers',
      value: String(Number(data.customers ?? 0)),
      change: 'Registered profiles',
      trend: 'flat' as const,
    },
    {
      id: 'products',
      label: 'Products',
      value: String(Number(data.products ?? 0)),
      change: 'Catalog items',
      trend: 'flat' as const,
    },
    {
      id: 'low-stock',
      label: 'Low stock',
      value: String(Number(data.low_stock_skus ?? 0)),
      change: 'Needs attention',
      trend: Number(data.low_stock_skus ?? 0) > 0 ? ('down' as const) : ('flat' as const),
    },
  ]

  const revenueSeries = asPoints(data.revenue_series)
  const salesSeries = asPoints(data.sales_series)
  const orderStatusBreakdown = asNamed(data.order_status)

  const recentOrders = Array.isArray(data.recent_orders)
    ? (data.recent_orders as Record<string, unknown>[]).map((row) => ({
        id: String(row.id),
        orderNumber: String(row.order_number ?? ''),
        customerName: String(row.customer_name ?? 'Customer'),
        total: Number(row.total ?? 0),
        status: String(row.status ?? 'pending') as OrderStatus,
        createdAt: String(row.created_at ?? ''),
        currency: String(row.currency ?? currency),
      }))
    : []

  if (dashboardQuery.isLoading) {
    return (
      <AdminPage
        title="Dashboard"
        description="Overview of store performance, inventory alerts, and recent activity."
        breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Dashboard' }]}
      >
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      </AdminPage>
    )
  }

  if (dashboardQuery.isError) {
    return (
      <AdminPage
        title="Dashboard"
        description="Overview of store performance, inventory alerts, and recent activity."
        breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Dashboard' }]}
      >
        <AdminCard>
          <div className="flex items-start gap-3 text-sm text-danger">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">Could not load dashboard data</p>
              <p className="mt-1 text-text-muted">
                Check that the API is running and your account has reports access, then refresh.
              </p>
            </div>
          </div>
        </AdminCard>
      </AdminPage>
    )
  }

  return (
    <AdminPage
      title="Dashboard"
      description="Live store metrics from your backend orders, customers, and catalog."
      breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Dashboard' }]}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {stats.map((stat) => (
          <StatCard
            key={stat.id}
            label={stat.label}
            value={stat.value}
            change={stat.change}
            trend={stat.trend}
          />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {revenueSeries.length ? (
          <AdminLineChart title="Revenue" description="Order totals by day" data={revenueSeries} />
        ) : (
          <AdminCard title="Revenue" description="Order totals by day">
            <EmptyChart message="No revenue data yet — place a paid order to see the chart." />
          </AdminCard>
        )}
        {salesSeries.length ? (
          <AdminBarChart title="Sales" description="Order volume by day" data={salesSeries} />
        ) : (
          <AdminCard title="Sales" description="Order volume by day">
            <EmptyChart message="No sales data yet — new orders will appear here by day." />
          </AdminCard>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {orderStatusBreakdown.length ? (
          <AdminPieChart title="Order status" description="Breakdown of all orders" data={orderStatusBreakdown} />
        ) : (
          <AdminCard title="Order status" description="Breakdown of all orders">
            <EmptyChart message="No orders to chart yet." />
          </AdminCard>
        )}
        <AdminCard title="Quick actions" description="Jump to common admin tasks">
          <div className="grid gap-2 sm:grid-cols-2">
            {quickActions.map((action) => {
              const Icon = action.icon
              return (
                <Link
                  key={action.href + action.label}
                  to={action.href}
                  className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:border-primary hover:text-primary"
                >
                  <Icon className="size-4" />
                  {action.label}
                </Link>
              )
            })}
          </div>
        </AdminCard>
      </div>

      <AdminCard title="Recent orders" description="Latest orders from the database">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-text-muted">
                <th className="px-2 py-2 font-medium">Order</th>
                <th className="px-2 py-2 font-medium">Customer</th>
                <th className="px-2 py-2 font-medium">Total</th>
                <th className="px-2 py-2 font-medium">Status</th>
                <th className="px-2 py-2 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-b border-border/60">
                  <td className="px-2 py-2">
                    <Link to={`/admin/orders/${order.id}`} className="text-primary hover:underline">
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-2 py-2">{order.customerName}</td>
                  <td className="px-2 py-2">{formatCurrency(order.total, order.currency)}</td>
                  <td className="px-2 py-2">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-2 py-2 text-text-muted">
                    {order.createdAt ? formatDateTime(order.createdAt) : '—'}
                  </td>
                </tr>
              ))}
              {!recentOrders.length ? (
                <tr>
                  <td colSpan={5} className="px-2 py-6 text-center text-text-muted">
                    No orders in the database yet
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </AdminCard>
    </AdminPage>
  )
}
