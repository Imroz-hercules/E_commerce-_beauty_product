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
  type AdminBrand,
  type AdminEntityStatus,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { DeleteDialog } from '@/components/feedback/DeleteDialog'
import { ImageUploadField } from '@/components/admin/ImageUploadField'
import { toast } from '@/store'
import { ROUTES } from '@/constants'
import { imageService } from '@/services/media/imageService'
import { brandService } from '../services/brandService'

const emptyForm = {
  name: '',
  slug: '',
  logo: '',
  description: '',
  status: 'active' as AdminEntityStatus,
}

export function BrandsPage() {
  const [items, setItems] = useState<AdminBrand[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<AdminBrand | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkOpen, setBulkOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [bulkDeleting, setBulkDeleting] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    setItems(await brandService.list())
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

  const openEdit = (row: AdminBrand) => {
    setEditing(row)
    setForm({
      name: row.name,
      slug: row.slug,
      logo: row.logo,
      description: row.description,
      status: row.status,
    })
    setDrawerOpen(true)
  }

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast({ title: 'Name is required', variant: 'danger' })
      return
    }
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || undefined,
      logo: form.logo,
      description: form.description,
      status: form.status,
    }
    try {
      if (editing) {
        await brandService.update(editing.id, payload)
        toast({ title: 'Brand updated', variant: 'success' })
      } else {
        await brandService.create(payload)
        toast({ title: 'Brand created', variant: 'success' })
      }
      setDrawerOpen(false)
      await refresh()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await brandService.remove(deleteId)
      setDeleteId(null)
      setSelectedIds((ids) => ids.filter((id) => id !== deleteId))
      toast({ title: 'Brand deleted', variant: 'success' })
      await refresh()
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Delete failed',
        variant: 'danger',
      })
    }
  }

  const handleBulkDelete = async () => {
    if (!selectedIds.length) return
    setBulkDeleting(true)
    try {
      await brandService.removeMany(selectedIds)
      setBulkOpen(false)
      setSelectedIds([])
      toast({ title: `${selectedIds.length} brands deleted`, variant: 'success' })
      await refresh()
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Bulk delete failed',
        variant: 'danger',
      })
    } finally {
      setBulkDeleting(false)
    }
  }

  const columns: DataTableColumn<AdminBrand>[] = [
    {
      id: 'logo',
      header: 'Logo',
      hideable: false,
      cell: (row) =>
        row.logo ? (
          <img src={imageService.resolveUrl(row.logo)} alt="" className="size-10 rounded object-cover" />
        ) : (
          <span className="text-text-muted">—</span>
        ),
    },
    {
      id: 'name',
      header: 'Name',
      accessor: 'name',
      sortable: true,
      cell: (row) => (
        <div>
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-text-muted">{row.slug}</p>
        </div>
      ),
    },
    {
      id: 'description',
      header: 'Description',
      accessor: 'description',
      minWidth: 200,
      cell: (row) => <span className="line-clamp-2 text-text-muted">{row.description}</span>,
    },
    { id: 'products', header: 'Products', accessor: 'productCount', sortable: true },
    {
      id: 'status',
      header: 'Status',
      accessor: 'status',
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: 'createdAt',
      header: 'Created',
      accessor: 'createdAt',
      sortable: true,
      cell: (row) => formatDate(row.createdAt),
    },
  ]

  return (
    <AdminPage
      title="Brands"
      description="Manage brand logos, descriptions, and visibility."
      breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Brands' }]}
      actions={
        <Button type="button" size="sm" onClick={openCreate}>
          <Plus className="size-4" /> Add brand
        </Button>
      }
    >
      <AdminCard padding={false}>
        <div className="space-y-4 p-4 sm:p-5">
          <AdminToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search brands…"
            actions={
              selectedIds.length > 0 ? (
                <Button type="button" variant="danger" size="sm" onClick={() => setBulkOpen(true)}>
                  <Trash2 className="size-4" /> Bulk delete ({selectedIds.length})
                </Button>
              ) : null
            }
          />
          <AdminTable
            columns={columns}
            data={items}
            loading={loading}
            search={search}
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            exportFileName="brands.csv"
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
        title={editing ? 'Edit brand' : 'Add brand'}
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
          <Input label="Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <Input label="Slug" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} hint="Leave blank to auto-generate" />
          <ImageUploadField
            label="Brand logo"
            value={form.logo}
            onChange={(logo) => setForm((f) => ({ ...f, logo }))}
            folder="brands"
          />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="brand-status" className="text-sm font-medium text-text">
              Status
            </label>
            <select
              id="brand-status"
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
        title="Delete brand"
        description="This will permanently remove the brand from the catalog."
      />
      <DeleteDialog
        isOpen={bulkOpen}
        onClose={() => !bulkDeleting && setBulkOpen(false)}
        onConfirm={() => void handleBulkDelete()}
        title="Bulk delete brands"
        description={`Delete ${selectedIds.length} selected brand${selectedIds.length === 1 ? '' : 's'}? This cannot be undone.`}
      />
    </AdminPage>
  )
}
