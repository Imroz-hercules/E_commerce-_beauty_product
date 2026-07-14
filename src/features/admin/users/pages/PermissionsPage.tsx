import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AdminPage,
  AdminCard,
  AdminToolbar,
  AdminTable,
  type DataTableColumn,
  type AdminPermission,
} from '@/features/admin/shared'
import { ROUTES } from '@/constants'
import { toast } from '@/store'
import { userService } from '../services/userService'

export function PermissionsPage() {
  const [items, setItems] = useState<AdminPermission[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      setItems(await userService.listPermissions())
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Failed to load permissions',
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

  const modules = useMemo(
    () => Array.from(new Set(items.map((item) => item.module))).sort(),
    [items],
  )

  const columns: DataTableColumn<AdminPermission>[] = [
    {
      id: 'module',
      header: 'Module',
      accessor: 'module',
      sortable: true,
      cell: (row) => <span className="capitalize">{row.module}</span>,
    },
    {
      id: 'key',
      header: 'Key',
      accessor: 'key',
      sortable: true,
      cell: (row) => <code className="text-xs text-text-muted">{row.key}</code>,
    },
    {
      id: 'label',
      header: 'Label',
      accessor: 'label',
      sortable: true,
    },
    {
      id: 'description',
      header: 'Description',
      accessor: 'description',
      minWidth: 220,
      cell: (row) => <span className="text-text-muted">{row.description || '—'}</span>,
    },
  ]

  return (
    <AdminPage
      title="Permissions"
      description="Canonical permission keys used by role-based access control."
      breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Permissions' }]}
    >
      <AdminCard padding={false}>
        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <AdminToolbar
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search permissions…"
            />
            <p className="text-sm text-text-muted">
              {items.length} permissions across {modules.length} modules
            </p>
          </div>
          <AdminTable
            columns={columns}
            data={items}
            loading={loading}
            search={search}
            exportFileName="permissions.csv"
          />
        </div>
      </AdminCard>
    </AdminPage>
  )
}
