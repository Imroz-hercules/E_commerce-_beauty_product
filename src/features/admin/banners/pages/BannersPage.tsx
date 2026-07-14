import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import {
  AdminPage,
  AdminCard,
  AdminToolbar,
  AdminDrawer,
  AdminTable,
  StatusBadge,
  formatDate,
  type DataTableColumn,
  type AdminBanner,
  type AdminEntityStatus,
  type BannerType,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ImageUploadField } from '@/components/admin/ImageUploadField'
import { DeleteDialog } from '@/components/feedback/DeleteDialog'
import { toast } from '@/store'
import { ROUTES } from '@/constants'
import { BANNER_TYPES, bannerService } from '../services/bannerService'
import { imageService } from '@/services/media/imageService'

const emptyForm = {
  title: '',
  type: 'homepage' as BannerType,
  image: '',
  href: '/',
  status: 'active' as AdminEntityStatus,
  sortOrder: '1',
  startsAt: '2026-01-01',
  endsAt: '2026-12-31',
}

export function BannersPage() {
  const [items, setItems] = useState<AdminBanner[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<AdminBanner | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    setItems(await bannerService.list())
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

  const openEdit = (row: AdminBanner) => {
    setEditing(row)
    setForm({
      title: row.title,
      type: row.type,
      image: row.image,
      href: row.href,
      status: row.status,
      sortOrder: String(row.sortOrder),
      startsAt: row.startsAt.slice(0, 10),
      endsAt: row.endsAt.slice(0, 10),
    })
    setDrawerOpen(true)
  }

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast({ title: 'Title is required', variant: 'danger' })
      return
    }
    if (!form.image.trim()) {
      toast({ title: 'Please upload an image or paste an image URL', variant: 'danger' })
      return
    }
    setSaving(true)
    const payload = {
      title: form.title.trim(),
      type: form.type,
      image: form.image,
      href: form.href,
      status: form.status,
      sortOrder: Number(form.sortOrder) || 0,
      startsAt: new Date(form.startsAt).toISOString(),
      endsAt: new Date(`${form.endsAt}T23:59:59.000Z`).toISOString(),
    }
    try {
      if (editing) {
        await bannerService.update(editing.id, payload)
        toast({ title: 'Banner updated', variant: 'success' })
      } else {
        await bannerService.create(payload)
        toast({ title: 'Banner created', variant: 'success' })
      }
      setDrawerOpen(false)
      await refresh()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    await bannerService.remove(deleteId)
    setDeleteId(null)
    toast({ title: 'Banner deleted', variant: 'success' })
    await refresh()
  }

  const columns: DataTableColumn<AdminBanner>[] = [
    {
      id: 'image',
      header: 'Image',
      hideable: false,
      cell: (row) =>
        row.image ? (
          <img
            src={imageService.resolveUrl(row.image)}
            alt=""
            className="h-10 w-16 rounded object-cover"
          />
        ) : (
          <span className="text-text-muted">—</span>
        ),
    },
    { id: 'title', header: 'Title', accessor: 'title', sortable: true },
    {
      id: 'type',
      header: 'Type',
      accessor: 'type',
      sortable: true,
      cell: (row) => <span className="capitalize">{row.type}</span>,
    },
    { id: 'sort', header: 'Order', accessor: 'sortOrder', sortable: true },
    {
      id: 'window',
      header: 'Schedule',
      accessor: 'startsAt',
      cell: (row) => (
        <span className="text-xs text-text-muted">
          {formatDate(row.startsAt)} – {formatDate(row.endsAt)}
        </span>
      ),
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
      title="Banners"
      description="Manage homepage, category, popup, and offer banners."
      breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Banners' }]}
      actions={
        <Button type="button" size="sm" onClick={openCreate}>
          <Plus className="size-4" /> Add banner
        </Button>
      }
    >
      <AdminCard padding={false}>
        <div className="space-y-4 p-4 sm:p-5">
          <AdminToolbar search={search} onSearchChange={setSearch} searchPlaceholder="Search banners…" />
          <AdminTable
            columns={columns}
            data={items}
            loading={loading}
            search={search}
            exportFileName="banners.csv"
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
        title={editing ? 'Edit banner' : 'Add banner'}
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
          <Input label="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="banner-type" className="text-sm font-medium text-text">
              Type
            </label>
            <select
              id="banner-type"
              className="h-10 rounded-md border border-border bg-surface px-3 text-sm"
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as BannerType }))}
            >
              {BANNER_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <ImageUploadField
            label="Banner image"
            value={form.image}
            folder="banners"
            onChange={(image) => setForm((f) => ({ ...f, image }))}
          />
          <Input label="Link href" value={form.href} onChange={(e) => setForm((f) => ({ ...f, href: e.target.value }))} />
          <Input label="Sort order" type="number" value={form.sortOrder} onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))} />
          <Input label="Starts" type="date" value={form.startsAt} onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))} />
          <Input label="Ends" type="date" value={form.endsAt} onChange={(e) => setForm((f) => ({ ...f, endsAt: e.target.value }))} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="banner-status" className="text-sm font-medium text-text">
              Status
            </label>
            <select
              id="banner-status"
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
        </div>
      </AdminDrawer>

      <DeleteDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => void handleDelete()}
        title="Delete banner"
        description="This will remove the banner from the mock data."
      />
    </AdminPage>
  )
}
