import { useCallback, useEffect, useMemo, useState } from 'react'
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
  type AdminCategory,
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
import { categoryService } from '../services/categoryService'

const emptyForm = {
  name: '',
  slug: '',
  parentId: '' as string,
  description: '',
  image: '',
  icon: '',
  status: 'active' as AdminEntityStatus,
  seoTitle: '',
  seoDescription: '',
}

export function CategoriesPage() {
  const [items, setItems] = useState<AdminCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<AdminCategory | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkOpen, setBulkOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [bulkDeleting, setBulkDeleting] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    setItems(await categoryService.list())
    setLoading(false)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refresh])

  const parentOptions = useMemo(
    () => items.filter((c) => !editing || c.id !== editing.id),
    [items, editing],
  )

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setDrawerOpen(true)
  }

  const openEdit = (row: AdminCategory) => {
    setEditing(row)
    setForm({
      name: row.name,
      slug: row.slug,
      parentId: row.parentId ?? '',
      description: row.description,
      image: row.image,
      icon: row.icon,
      status: row.status,
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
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
      parentId: form.parentId || null,
      description: form.description,
      image: form.image,
      icon: form.icon,
      status: form.status,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
    }
    try {
      if (editing) {
        await categoryService.update(editing.id, payload)
        toast({ title: 'Category updated', variant: 'success' })
      } else {
        await categoryService.create(payload)
        toast({ title: 'Category created', variant: 'success' })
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
      await categoryService.remove(deleteId)
      setDeleteId(null)
      setSelectedIds((ids) => ids.filter((id) => id !== deleteId))
      toast({ title: 'Category deleted', variant: 'success' })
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
      await categoryService.removeMany(selectedIds)
      setBulkOpen(false)
      setSelectedIds([])
      toast({ title: `${selectedIds.length} categories deleted`, variant: 'success' })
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

  const columns: DataTableColumn<AdminCategory>[] = [
    {
      id: 'image',
      header: 'Image',
      hideable: false,
      cell: (row) =>
        row.image ? (
          <img src={imageService.resolveUrl(row.image)} alt="" className="size-10 rounded object-cover" />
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
      id: 'parent',
      header: 'Parent',
      accessor: (row) => items.find((c) => c.id === row.parentId)?.name ?? '—',
      sortable: true,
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
      title="Categories"
      description="Organize the catalog with parent and child categories."
      breadcrumbs={[
        { label: 'Admin', href: ROUTES.ADMIN_DASHBOARD },
        { label: 'Categories' },
      ]}
      actions={
        <Button type="button" size="sm" onClick={openCreate}>
          <Plus className="size-4" /> Add category
        </Button>
      }
    >
      <AdminCard padding={false}>
        <div className="space-y-4 p-4 sm:p-5">
          <AdminToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search categories…"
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
            exportFileName="categories.csv"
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
        title={editing ? 'Edit category' : 'Add category'}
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
          <div className="flex flex-col gap-1.5">
            <label htmlFor="cat-parent" className="text-sm font-medium text-text">
              Parent
            </label>
            <select
              id="cat-parent"
              className="h-10 rounded-md border border-border bg-surface px-3 text-sm"
              value={form.parentId}
              onChange={(e) => setForm((f) => ({ ...f, parentId: e.target.value }))}
            >
              <option value="">None (top level)</option>
              {parentOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="cat-status" className="text-sm font-medium text-text">
              Status
            </label>
            <select
              id="cat-status"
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
          <ImageUploadField
            label="Category image"
            value={form.image}
            onChange={(image) => setForm((f) => ({ ...f, image }))}
            folder="categories"
          />
          <Input label="Icon" value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          <Input label="SEO title" value={form.seoTitle} onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))} />
          <Textarea label="SEO description" value={form.seoDescription} onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))} rows={3} />
        </div>
      </AdminDrawer>

      <DeleteDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => void handleDelete()}
        title="Delete category"
        description="This will permanently remove the category from the catalog."
      />
      <DeleteDialog
        isOpen={bulkOpen}
        onClose={() => !bulkDeleting && setBulkOpen(false)}
        onConfirm={() => void handleBulkDelete()}
        title="Bulk delete categories"
        description={`Delete ${selectedIds.length} selected categor${selectedIds.length === 1 ? 'y' : 'ies'}? This cannot be undone.`}
      />
    </AdminPage>
  )
}
