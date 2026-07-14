import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pencil } from 'lucide-react'
import {
  AdminPage,
  AdminCard,
  AdminToolbar,
  AdminDrawer,
  AdminTable,
  type DataTableColumn,
  type AdminRole,
  type AdminPermission,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { toast } from '@/store'
import { ROUTES } from '@/constants'
import { userService } from '../services/userService'
import { cn } from '@/utils'

export function RolesPage() {
  const [items, setItems] = useState<AdminRole[]>([])
  const [permissions, setPermissions] = useState<AdminPermission[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<AdminRole | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedKeys, setSelectedKeys] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [roles, permissionList] = await Promise.all([
        userService.listRoles(),
        userService.listPermissions(),
      ])
      setItems(roles)
      setPermissions(permissionList)
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Failed to load roles',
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

  const permissionsByModule = useMemo(() => {
    const groups = new Map<string, AdminPermission[]>()
    for (const permission of permissions) {
      const list = groups.get(permission.module) ?? []
      list.push(permission)
      groups.set(permission.module, list)
    }
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b))
  }, [permissions])

  const openEdit = (row: AdminRole) => {
    setEditing(row)
    setName(row.name)
    setDescription(row.description)
    setSelectedKeys([...row.permissions])
    setDrawerOpen(true)
  }

  const togglePermission = (key: string) => {
    setSelectedKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    )
  }

  const handleSave = async () => {
    if (!editing) return
    if (!name.trim()) {
      toast({ title: 'Role name is required', variant: 'danger' })
      return
    }
    setSaving(true)
    try {
      await userService.updateRole(editing.id, {
        name: name.trim(),
        description: description.trim(),
        permissionKeys: editing.slug === 'admin' ? undefined : selectedKeys,
      })
      toast({ title: 'Role updated', variant: 'success' })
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

  const columns: DataTableColumn<AdminRole>[] = [
    {
      id: 'name',
      header: 'Role',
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
      minWidth: 220,
      cell: (row) => <span className="line-clamp-2 text-text-muted">{row.description || '—'}</span>,
    },
    {
      id: 'permissions',
      header: 'Permissions',
      sortable: true,
      accessor: (row) => row.permissions.length,
      cell: (row) => (
        <span className="tabular-nums">
          {row.slug === 'admin' ? 'All' : row.permissions.length}
        </span>
      ),
    },
    {
      id: 'users',
      header: 'Users',
      accessor: 'userCount',
      sortable: true,
    },
  ]

  return (
    <AdminPage
      title="Roles"
      description="Role definitions and permission sets."
      breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Roles' }]}
    >
      <AdminCard padding={false}>
        <div className="space-y-4 p-4 sm:p-5">
          <AdminToolbar search={search} onSearchChange={setSearch} searchPlaceholder="Search roles…" />
          <AdminTable
            columns={columns}
            data={items}
            loading={loading}
            search={search}
            exportFileName="roles.csv"
            rowActions={(row) => (
              <Button type="button" variant="ghost" size="sm" aria-label="Edit" onClick={() => openEdit(row)}>
                <Pencil className="size-4" />
              </Button>
            )}
          />
        </div>
      </AdminCard>

      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Edit role'}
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
        <div className="space-y-4">
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Textarea
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {editing?.slug === 'admin' ? (
            <p className="rounded-md border border-border bg-gray-50 px-3 py-2 text-sm text-text-muted">
              The admin role always keeps every permission. You can still update its name and
              description.
            </p>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-medium text-text">Permissions</p>
              {permissionsByModule.map(([module, modulePermissions]) => (
                <div key={module} className="rounded-md border border-border p-3">
                  <p className="mb-2 text-xs font-semibold tracking-wide text-text-muted uppercase">
                    {module}
                  </p>
                  <div className="space-y-2">
                    {modulePermissions.map((permission) => {
                      const checked = selectedKeys.includes(permission.key)
                      return (
                        <label
                          key={permission.id}
                          className={cn(
                            'flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-gray-50',
                            checked && 'bg-primary-light/30',
                          )}
                        >
                          <input
                            type="checkbox"
                            className="mt-0.5"
                            checked={checked}
                            onChange={() => togglePermission(permission.key)}
                          />
                          <span>
                            <span className="font-medium text-text">{permission.label}</span>
                            <span className="mt-0.5 block text-xs text-text-muted">{permission.key}</span>
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </AdminDrawer>
    </AdminPage>
  )
}
