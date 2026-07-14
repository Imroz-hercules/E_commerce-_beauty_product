import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import {
  AdminPage,
  AdminCard,
  AdminToolbar,
  AdminDrawer,
  AdminTable,
  StatusBadge,
  formatDateTime,
  type DataTableColumn,
  type AdminUser,
  type AdminRole,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { DeleteDialog } from '@/components/feedback/DeleteDialog'
import { toast } from '@/store'
import { ROUTES } from '@/constants'
import { userService } from '../services/userService'

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  roleSlug: 'manager',
  status: 'active',
  password: '',
}

export function UsersListPage() {
  const [items, setItems] = useState<AdminUser[]>([])
  const [roles, setRoles] = useState<AdminRole[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<AdminUser | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [users, roleList] = await Promise.all([
        userService.listUsers(),
        userService.listRoles(),
      ])
      setItems(users)
      setRoles(roleList)
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Failed to load users',
        variant: 'danger',
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refresh])

  const roleOptions = useMemo(
    () => roles.filter((role) => role.slug !== 'customer'),
    [roles],
  )

  const openCreate = () => {
    setEditing(null)
    setForm({
      ...emptyForm,
      roleSlug: roleOptions[0]?.slug ?? 'manager',
    })
    setDrawerOpen(true)
  }

  const openEdit = (row: AdminUser) => {
    setEditing(row)
    setForm({
      firstName: row.firstName,
      lastName: row.lastName,
      email: row.email,
      phone: row.phone ?? '',
      roleSlug: row.roleSlug || 'manager',
      status: row.status,
      password: '',
    })
    setDrawerOpen(true)
  }

  const handleSave = async () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      toast({ title: 'First and last name are required', variant: 'danger' })
      return
    }
    if (!editing && !form.email.trim()) {
      toast({ title: 'Email is required', variant: 'danger' })
      return
    }
    if (!editing && !form.password) {
      toast({ title: 'Password is required for new users', variant: 'danger' })
      return
    }
    setSaving(true)
    try {
      if (editing) {
        await userService.updateUser(editing.id, {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          phone: form.phone.trim() || undefined,
          roleSlug: form.roleSlug,
          status: form.status,
          password: form.password || undefined,
        })
        toast({ title: 'User updated', variant: 'success' })
      } else {
        await userService.createUser({
          email: form.email.trim(),
          password: form.password,
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          phone: form.phone.trim() || undefined,
          roleSlug: form.roleSlug,
          status: form.status,
        })
        toast({ title: 'User created', variant: 'success' })
      }
      setDrawerOpen(false)
      await refresh()
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Save failed',
        variant: 'danger',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await userService.removeUser(deleteId)
      setDeleteId(null)
      toast({ title: 'User deleted', variant: 'success' })
      await refresh()
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Delete failed',
        variant: 'danger',
      })
    }
  }

  const columns: DataTableColumn<AdminUser>[] = [
    {
      id: 'name',
      header: 'Name',
      sortable: true,
      accessor: (row) => `${row.firstName} ${row.lastName}`,
      cell: (row) => (
        <div>
          <p className="font-medium">
            {row.firstName} {row.lastName}
          </p>
          <p className="text-xs text-text-muted">{row.email}</p>
        </div>
      ),
    },
    {
      id: 'role',
      header: 'Role',
      accessor: 'roleName',
      sortable: true,
      cell: (row) => (
        <span className="capitalize">{row.roleName || row.roleSlug || '—'}</span>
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
      id: 'lastLogin',
      header: 'Last login',
      accessor: 'lastLogin',
      sortable: true,
      cell: (row) => (row.lastLogin ? formatDateTime(row.lastLogin) : '—'),
    },
    {
      id: 'createdAt',
      header: 'Created',
      accessor: 'createdAt',
      sortable: true,
      cell: (row) => (row.createdAt ? formatDateTime(row.createdAt) : '—'),
    },
  ]

  return (
    <AdminPage
      title="Users"
      description="Manage staff accounts, roles, and access status."
      breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Users' }]}
      actions={
        <Button type="button" size="sm" onClick={openCreate}>
          <Plus className="size-4" /> Add user
        </Button>
      }
    >
      <AdminCard padding={false}>
        <div className="space-y-4 p-4 sm:p-5">
          <AdminToolbar search={search} onSearchChange={setSearch} searchPlaceholder="Search users…" />
          <AdminTable
            columns={columns}
            data={items}
            loading={loading}
            search={search}
            exportFileName="users.csv"
            rowActions={(row) => (
              <div className="inline-flex gap-1">
                <Button type="button" variant="ghost" size="sm" aria-label="Edit" onClick={() => openEdit(row)}>
                  <Pencil className="size-4" />
                </Button>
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
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'Edit user' : 'Add user'}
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
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="First name"
              value={form.firstName}
              onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
            />
            <Input
              label="Last name"
              value={form.lastName}
              onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={form.email}
            disabled={Boolean(editing)}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          />
          <Input
            label={editing ? 'New password (optional)' : 'Password'}
            type="password"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            hint="Min 8 chars with upper, lower, number, and special character"
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="user-role" className="text-sm font-medium text-text">
              Role
            </label>
            <select
              id="user-role"
              className="h-10 rounded-md border border-border bg-surface px-3 text-sm"
              value={form.roleSlug}
              onChange={(e) => setForm((f) => ({ ...f, roleSlug: e.target.value }))}
            >
              {roleOptions.map((role) => (
                <option key={role.id} value={role.slug}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="user-status" className="text-sm font-medium text-text">
              Status
            </label>
            <select
              id="user-status"
              className="h-10 rounded-md border border-border bg-surface px-3 text-sm"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>
      </AdminDrawer>

      <DeleteDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => void handleDelete()}
        title="Delete user"
        description="This soft-deletes the staff account. They will no longer be able to sign in."
      />
    </AdminPage>
  )
}
