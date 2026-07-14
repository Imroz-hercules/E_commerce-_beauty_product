import type { AuthRole, AuthUser } from '@/types'

const ADMIN_ROLES: AuthRole[] = ['admin', 'manager', 'inventory', 'marketing', 'support']

export function hasAdminAccess(user: AuthUser | null | undefined): boolean {
  if (!user) return false
  if (ADMIN_ROLES.includes(user.role)) return true
  const perms = user.permissions ?? []
  return perms.includes('admin.access') || perms.some((p) => p.startsWith('admin.'))
}
