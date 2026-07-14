import { useCallback, useEffect, useState } from 'react'
import { Check, Trash2, X } from 'lucide-react'
import {
  AdminPage,
  AdminCard,
  AdminToolbar,
  AdminDrawer,
  AdminTable,
  StatusBadge,
  formatDate,
  type DataTableColumn,
  type AdminReview,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { DeleteDialog } from '@/components/feedback/DeleteDialog'
import { toast } from '@/store'
import { ROUTES } from '@/constants'
import { reviewService } from '../services/reviewService'

export function ReviewsPage() {
  const [items, setItems] = useState<AdminReview[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [replying, setReplying] = useState<AdminReview | null>(null)
  const [reply, setReply] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    setItems(await reviewService.list())
    setLoading(false)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refresh])

  const handleApprove = async (id: string) => {
    await reviewService.setStatus(id, 'approved')
    toast({ title: 'Review approved', variant: 'success' })
    await refresh()
  }

  const handleReject = async (id: string) => {
    await reviewService.setStatus(id, 'rejected')
    toast({ title: 'Review rejected', variant: 'success' })
    await refresh()
  }

  const handleDelete = async () => {
    if (!deleteId) return
    await reviewService.remove(deleteId)
    setDeleteId(null)
    toast({ title: 'Review deleted', variant: 'success' })
    await refresh()
  }

  const openReply = (row: AdminReview) => {
    setReplying(row)
    setReply(row.reply)
  }

  const handleSaveReply = async () => {
    if (!replying) return
    setSaving(true)
    try {
      await reviewService.setReply(replying.id, reply)
      toast({ title: 'Reply saved (placeholder)', variant: 'success' })
      setReplying(null)
      await refresh()
    } finally {
      setSaving(false)
    }
  }

  const columns: DataTableColumn<AdminReview>[] = [
    {
      id: 'product',
      header: 'Product',
      accessor: 'productName',
      sortable: true,
    },
    {
      id: 'customer',
      header: 'Customer',
      accessor: 'customerName',
      sortable: true,
    },
    {
      id: 'rating',
      header: 'Rating',
      accessor: 'rating',
      sortable: true,
      cell: (row) => `${row.rating}/5`,
    },
    {
      id: 'review',
      header: 'Review',
      accessor: 'title',
      minWidth: 220,
      cell: (row) => (
        <div>
          <p className="font-medium">{row.title}</p>
          <p className="line-clamp-2 text-xs text-text-muted">{row.body}</p>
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
      id: 'createdAt',
      header: 'Date',
      accessor: 'createdAt',
      sortable: true,
      cell: (row) => formatDate(row.createdAt),
    },
  ]

  return (
    <AdminPage
      title="Reviews"
      description="Moderate product reviews and draft replies."
      breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Reviews' }]}
    >
      <AdminCard padding={false}>
        <div className="space-y-4 p-4 sm:p-5">
          <AdminToolbar search={search} onSearchChange={setSearch} searchPlaceholder="Search reviews…" />
          <AdminTable
            columns={columns}
            data={items}
            loading={loading}
            search={search}
            exportFileName="reviews.csv"
            rowActions={(row) => (
              <div className="inline-flex flex-wrap justify-end gap-1">
                <Button type="button" variant="outline" size="sm" onClick={() => openReply(row)}>
                  Reply
                </Button>
                {row.status !== 'approved' ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Approve"
                    onClick={() => void handleApprove(row.id)}
                  >
                    <Check className="size-4 text-success" />
                  </Button>
                ) : null}
                {row.status !== 'rejected' ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Reject"
                    onClick={() => void handleReject(row.id)}
                  >
                    <X className="size-4 text-warning" />
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Delete"
                  onClick={() => setDeleteId(row.id)}
                >
                  <Trash2 className="size-4 text-danger" />
                </Button>
              </div>
            )}
          />
        </div>
      </AdminCard>

      <AdminDrawer
        open={Boolean(replying)}
        onClose={() => setReplying(null)}
        title="Reply to review"
        footer={
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setReplying(null)}>
              Cancel
            </Button>
            <Button type="button" onClick={() => void handleSaveReply()} disabled={saving}>
              {saving ? 'Saving…' : 'Save reply'}
            </Button>
          </div>
        }
      >
        {replying ? (
          <div className="space-y-3">
            <div>
              <p className="font-medium text-text">{replying.title}</p>
              <p className="mt-1 text-sm text-text-muted">{replying.body}</p>
            </div>
            <Textarea
              label="Reply"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Write a public reply…"
            />
          </div>
        ) : null}
      </AdminDrawer>

      <DeleteDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => void handleDelete()}
        title="Delete review"
        description="This will permanently remove the review from the mock data."
      />
    </AdminPage>
  )
}
