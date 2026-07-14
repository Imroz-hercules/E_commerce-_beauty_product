import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import {
  AdminPage,
  AdminCard,
  AdminToolbar,
  AdminDrawer,
  AdminTable,
  StatusBadge,
  formatCurrency,
  formatDate,
  type DataTableColumn,
  type AdminCoupon,
  type AdminEntityStatus,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { DeleteDialog } from '@/components/feedback/DeleteDialog'
import { toast } from '@/store'
import { ROUTES } from '@/constants'
import { couponService } from '../services/couponService'

const emptyForm = {
  code: '',
  type: 'percent' as AdminCoupon['type'],
  value: '10',
  usageLimit: '100',
  minOrder: '0',
  status: 'active' as AdminEntityStatus,
  startsAt: '2026-01-01',
  expiresAt: '2026-12-31',
  description: '',
}

export function CouponsPage() {
  const [items, setItems] = useState<AdminCoupon[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<AdminCoupon | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    setItems(await couponService.list())
    setLoading(false)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refresh])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setDrawerOpen(true)
  }

  const openEdit = (row: AdminCoupon) => {
    setEditing(row)
    setForm({
      code: row.code,
      type: row.type,
      value: String(row.value),
      usageLimit: String(row.usageLimit),
      minOrder: String(row.minOrder),
      status: row.status,
      startsAt: row.startsAt.slice(0, 10),
      expiresAt: row.expiresAt.slice(0, 10),
      description: row.description,
    })
    setDrawerOpen(true)
  }

  const handleSave = async () => {
    if (!form.code.trim()) {
      toast({ title: 'Code is required', variant: 'danger' })
      return
    }
    setSaving(true)
    const payload = {
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value) || 0,
      usageLimit: Number(form.usageLimit) || 0,
      minOrder: Number(form.minOrder) || 0,
      status: form.status,
      startsAt: new Date(form.startsAt).toISOString(),
      expiresAt: new Date(`${form.expiresAt}T23:59:59.000Z`).toISOString(),
      description: form.description,
    }
    try {
      if (editing) {
        await couponService.update(editing.id, payload)
        toast({ title: 'Coupon updated', variant: 'success' })
      } else {
        await couponService.create(payload)
        toast({ title: 'Coupon created', variant: 'success' })
      }
      setDrawerOpen(false)
      await refresh()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    await couponService.remove(deleteId)
    setDeleteId(null)
    toast({ title: 'Coupon deleted', variant: 'success' })
    await refresh()
  }

  const columns: DataTableColumn<AdminCoupon>[] = [
    {
      id: 'code',
      header: 'Code',
      accessor: 'code',
      sortable: true,
      cell: (row) => <span className="font-mono font-medium">{row.code}</span>,
    },
    {
      id: 'type',
      header: 'Type',
      accessor: 'type',
      sortable: true,
      cell: (row) => (row.type === 'percent' ? `${row.value}%` : formatCurrency(row.value)),
    },
    {
      id: 'usage',
      header: 'Usage',
      accessor: (row) => `${row.usageCount}/${row.usageLimit}`,
      sortable: true,
    },
    {
      id: 'minOrder',
      header: 'Min order',
      accessor: 'minOrder',
      sortable: true,
      cell: (row) => formatCurrency(row.minOrder),
    },
    {
      id: 'expires',
      header: 'Expires',
      accessor: 'expiresAt',
      sortable: true,
      cell: (row) => formatDate(row.expiresAt),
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
      title="Coupons"
      description="Create and manage promotional discount codes."
      breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Coupons' }]}
      actions={
        <Button type="button" size="sm" onClick={openCreate}>
          <Plus className="size-4" /> Add coupon
        </Button>
      }
    >
      <AdminCard padding={false}>
        <div className="space-y-4 p-4 sm:p-5">
          <AdminToolbar search={search} onSearchChange={setSearch} searchPlaceholder="Search coupons…" />
          <AdminTable
            columns={columns}
            data={items}
            loading={loading}
            search={search}
            exportFileName="coupons.csv"
            rowActions={(row) => (
              <div className="inline-flex gap-1">
                <Button type="button" variant="ghost" size="sm" aria-label="Edit" onClick={() => openEdit(row)}>
                  <Pencil className="size-4" />
                </Button>
                <Button type="button" variant="ghost" size="sm" aria-label="Delete" onClick={() => setDeleteId(row.id)}>
                  <Trash2 className="size-4 text-danger" />
                </Button>
              </div>
            )}
          />
        </div>
      </AdminCard>

      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'Edit coupon' : 'Add coupon'}
        footer={
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={() => void handleSave()} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <Input label="Code" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="coupon-type" className="text-sm font-medium text-text">
              Type
            </label>
            <select
              id="coupon-type"
              className="h-10 rounded-md border border-border bg-surface px-3 text-sm"
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as AdminCoupon['type'] }))}
            >
              <option value="percent">Percent</option>
              <option value="fixed">Fixed amount</option>
            </select>
          </div>
          <Input label="Value" type="number" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))} />
          <Input label="Usage limit" type="number" value={form.usageLimit} onChange={(e) => setForm((f) => ({ ...f, usageLimit: e.target.value }))} />
          <Input label="Min order" type="number" value={form.minOrder} onChange={(e) => setForm((f) => ({ ...f, minOrder: e.target.value }))} />
          <Input label="Starts" type="date" value={form.startsAt} onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))} />
          <Input label="Expires" type="date" value={form.expiresAt} onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="coupon-status" className="text-sm font-medium text-text">
              Status
            </label>
            <select
              id="coupon-status"
              className="h-10 rounded-md border border-border bg-surface px-3 text-sm"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as AdminEntityStatus }))}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <Textarea label="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
        </div>
      </AdminDrawer>

      <DeleteDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => void handleDelete()}
        title="Delete coupon"
        description="This will remove the coupon from the mock data."
      />
    </AdminPage>
  )
}
