import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import {
  AdminPage,
  AdminCard,
  AdminToolbar,
  AdminTable,
  formatCurrency,
  formatDateTime,
  type DataTableColumn,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { ROUTES } from '@/constants'
import { BillingTabs } from '../components/BillingTabs'
import { InvoicePreview } from '../components/InvoicePreview'
import { listHistory, getInvoice } from '../services/billingService'
import type { HistoryRow, Invoice } from '../types/billing'

type HistoryTableRow = HistoryRow & { id: string }

export function SalesHistoryPage() {
  const [rows, setRows] = useState<HistoryTableRow[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [channelFilter, setChannelFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false)
  const [loadingInvoice, setLoadingInvoice] = useState(false)

  const fetchHistory = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await listHistory({
        search: search || undefined,
        channel: channelFilter || undefined,
        status: statusFilter || undefined,
      })
      setRows(result.rows.map((row) => ({ ...row, id: row.orderId })))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history')
      setRows([])
    } finally {
      setLoading(false)
    }
  }, [search, channelFilter, statusFilter])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchHistory()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [fetchHistory])

  const handleViewInvoice = async (orderId: string) => {
    setLoadingInvoice(true)
    setError(null)
    try {
      setSelectedInvoice(await getInvoice(orderId))
      setInvoiceModalOpen(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load invoice')
    } finally {
      setLoadingInvoice(false)
    }
  }

  const columns: DataTableColumn<HistoryTableRow>[] = [
    {
      id: 'invoice',
      header: 'Invoice',
      accessor: 'invoiceNumber',
      cell: (row) => row.invoiceNumber || row.orderNumber,
    },
    {
      id: 'customer',
      header: 'Customer',
      accessor: 'customerName',
      cell: (row) => (
        <div>
          <p className="font-medium">{row.customerName}</p>
          {row.customerPhone ? (
            <p className="text-xs text-text-muted">{row.customerPhone}</p>
          ) : null}
        </div>
      ),
    },
    {
      id: 'date',
      header: 'Date',
      accessor: 'createdAt',
      cell: (row) => formatDateTime(row.createdAt),
    },
    {
      id: 'paymentMode',
      header: 'Payment',
      accessor: 'paymentMode',
      cell: (row) => row.paymentMode || '—',
    },
    {
      id: 'amount',
      header: 'Amount',
      accessor: 'amount',
      cell: (row) => formatCurrency(row.amount),
    },
    {
      id: 'channel',
      header: 'Channel',
      accessor: 'channel',
      cell: (row) => (
        <span className="inline-flex rounded-full bg-gray-100 px-2 py-1 text-xs font-medium uppercase text-text">
          {row.channel}
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      accessor: 'paymentStatus',
      cell: (row) => {
        const status = row.paymentStatus
        let color = 'bg-gray-100 text-text'
        if (status === 'captured') color = 'bg-green-100 text-green-700'
        else if (status === 'pending') color = 'bg-yellow-100 text-yellow-700'
        else if (status === 'refunded') color = 'bg-red-100 text-red-700'
        else if (status === 'partially_refunded') color = 'bg-orange-100 text-orange-700'
        return (
          <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${color}`}>
            {status}
          </span>
        )
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void handleViewInvoice(row.orderId)}
            disabled={loadingInvoice}
            aria-label="View invoice"
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Link
            to={`${ROUTES.ADMIN_BILLING_RETURNS}?orderId=${row.orderId}`}
            className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium text-primary hover:underline"
          >
            Refund
          </Link>
        </div>
      ),
    },
  ]

  return (
    <AdminPage title="Sales History" description="Past invoices and store sales — view or refund from here.">
      <BillingTabs />

      <AdminCard>
        <AdminToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by invoice, customer, phone..."
          filters={
            <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
              <select
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text sm:w-auto"
              >
                <option value="">All Channels</option>
                <option value="pos">POS</option>
                <option value="quick">Quick</option>
                <option value="online">Online</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text sm:w-auto"
              >
                <option value="">All Status</option>
                <option value="captured">Paid</option>
                <option value="pending">Pending</option>
                <option value="refunded">Refunded</option>
                <option value="partially_refunded">Partially Refunded</option>
              </select>
            </div>
          }
          actions={
            <Button type="button" size="sm" onClick={() => void fetchHistory()} disabled={loading}>
              {loading ? 'Loading...' : 'Refresh'}
            </Button>
          }
        />

        {error ? <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

        <div className="mt-4">
          <AdminTable columns={columns} data={rows} loading={loading} />
        </div>
      </AdminCard>

      <Modal
        isOpen={invoiceModalOpen}
        onClose={() => {
          setInvoiceModalOpen(false)
          setSelectedInvoice(null)
        }}
        title="Invoice"
      >
        {selectedInvoice ? <InvoicePreview invoice={selectedInvoice} /> : null}
      </Modal>
    </AdminPage>
  )
}
