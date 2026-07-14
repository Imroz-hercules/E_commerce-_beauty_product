import { useQuery } from '@tanstack/react-query'
import { Download, FileSpreadsheet, Printer } from 'lucide-react'
import {
  AdminPage,
  AdminLineChart,
  AdminBarChart,
  AdminPieChart,
  AdminAreaChart,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { toast } from '@/store'
import { ROUTES } from '@/constants'
import { reportsApi } from '@/api'
import { QUERY_KEYS } from '@/api/queryKeys'

function asPoints(value: unknown): Array<{ label: string; value: number }> {
  if (!Array.isArray(value)) return []
  return value.map((item, index) => {
    const row = item as Record<string, unknown>
    return {
      label: String(row.label ?? row.name ?? row.period ?? index),
      value: Number(row.value ?? row.total ?? row.count ?? 0),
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

function downloadCsv(filename: string, rows: Array<Record<string, string | number>>) {
  if (rows.length === 0) return
  const headers = Object.keys(rows[0]!)
  const lines = [
    headers.join(','),
    ...rows.map((row) =>
      headers.map((key) => `"${String(row[key] ?? '').replaceAll('"', '""')}"`).join(','),
    ),
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function ReportsPage() {
  const salesQuery = useQuery({
    queryKey: QUERY_KEYS.reports.sales(),
    queryFn: () => reportsApi.sales(),
  })
  const inventoryQuery = useQuery({
    queryKey: QUERY_KEYS.reports.inventory(),
    queryFn: () => reportsApi.inventory(),
  })
  const customersQuery = useQuery({
    queryKey: QUERY_KEYS.reports.customers(),
    queryFn: () => reportsApi.customers(),
  })
  const revenueQuery = useQuery({
    queryKey: QUERY_KEYS.reports.revenue(),
    queryFn: () => reportsApi.revenue(),
  })

  const salesReport = asPoints(salesQuery.data?.series ?? salesQuery.data?.sales ?? salesQuery.data)
  const revenueByCategory = asNamed(
    revenueQuery.data?.by_category ?? revenueQuery.data?.categories ?? [],
  )
  const inventoryReport = asNamed(
    inventoryQuery.data?.status ?? inventoryQuery.data?.breakdown ?? [],
  )
  const customerGrowth = asPoints(
    customersQuery.data?.growth ?? customersQuery.data?.series ?? [],
  )
  const orderReport = asPoints(salesQuery.data?.orders ?? salesQuery.data?.order_series ?? [])

  const handleCsvExport = () => {
    downloadCsv(
      'sales-report.csv',
      salesReport.map((p) => ({ period: p.label, value: p.value })),
    )
    downloadCsv(
      'revenue-by-category.csv',
      revenueByCategory.map((p) => ({ category: p.name, revenue: p.value })),
    )
    toast({ title: 'CSV exported', variant: 'success' })
  }

  const loading =
    salesQuery.isLoading || inventoryQuery.isLoading || customersQuery.isLoading || revenueQuery.isLoading

  return (
    <AdminPage
      title="Reports"
      description="Sales, inventory, and customer growth insights."
      breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Reports' }]}
      actions={
        <>
          <Button type="button" variant="outline" size="sm" onClick={handleCsvExport}>
            <Download className="size-4" /> Export CSV
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => toast({ title: 'Excel export placeholder', variant: 'info' })}
          >
            <FileSpreadsheet className="size-4" /> Excel
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => toast({ title: 'Print placeholder', variant: 'info' })}
          >
            <Printer className="size-4" /> Print
          </Button>
        </>
      }
    >
      {loading ? (
        <div className="flex justify-center py-10">
          <Spinner />
        </div>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-2">
        <AdminBarChart title="Sales" data={salesReport} />
        <AdminPieChart title="Revenue by category" data={revenueByCategory} />
        <AdminPieChart title="Inventory status" data={inventoryReport} />
        <AdminAreaChart title="Customer growth" data={customerGrowth} />
        <AdminLineChart title="Orders" data={orderReport} />
      </div>
    </AdminPage>
  )
}
