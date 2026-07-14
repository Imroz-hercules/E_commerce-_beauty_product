import { usersApi, type AdminUserCreateInput, type AdminUserUpdateInput } from '@/api/users'
import type { AdminPermission, AdminRole, AdminUser } from '@/features/admin/shared/types'

function mapUser(raw: Awaited<ReturnType<typeof usersApi.listUsers>>[number]): AdminUser {
  return {
    id: String(raw.id),
    firstName: String(raw.first_name ?? ''),
    lastName: String(raw.last_name ?? ''),
    email: String(raw.email ?? ''),
    phone: raw.phone ? String(raw.phone) : undefined,
    roleId: String(raw.role_id ?? ''),
    roleSlug: String(raw.role_slug ?? ''),
    roleName: String(raw.role_name ?? ''),
    status: (String(raw.status ?? 'active') as AdminUser['status']) || 'active',
    lastLogin: String(raw.last_login_at ?? ''),
    createdAt: String(raw.created_at ?? ''),
    avatar: String(raw.avatar_url ?? ''),
  }
}

function mapRole(raw: Awaited<ReturnType<typeof usersApi.listRoles>>[number]): AdminRole {
  return {
    id: String(raw.id),
    slug: String(raw.slug ?? ''),
    name: String(raw.name ?? ''),
    description: String(raw.description ?? ''),
    roleType: String(raw.role_type ?? ''),
    permissions: Array.isArray(raw.permissions) ? raw.permissions.map(String) : [],
    userCount: Number(raw.user_count ?? 0),
  }
}

function mapPermission(
  raw: Awaited<ReturnType<typeof usersApi.listPermissions>>[number],
): AdminPermission {
  return {
    id: String(raw.id),
    key: String(raw.key ?? ''),
    label: String(raw.label ?? ''),
    module: String(raw.module ?? ''),
    description: raw.description ? String(raw.description) : undefined,
  }
}

export const userService = {
  async listUsers(): Promise<AdminUser[]> {
    const items = await usersApi.listUsers({ page_size: 100 })
    return items.map(mapUser)
  },

  async listRoles(): Promise<AdminRole[]> {
    const items = await usersApi.listRoles(false)
    return items.map(mapRole)
  },

  async listPermissions(): Promise<AdminPermission[]> {
    const items = await usersApi.listPermissions()
    return items.map(mapPermission)
  },

  async createUser(input: {
    email: string
    password: string
    firstName: string
    lastName: string
    phone?: string
    roleSlug: string
    status?: string
  }): Promise<AdminUser> {
    const payload: AdminUserCreateInput = {
      email: input.email,
      password: input.password,
      first_name: input.firstName,
      last_name: input.lastName,
      phone: input.phone,
      role_slug: input.roleSlug,
      status: input.status ?? 'active',
    }
    return mapUser(await usersApi.createUser(payload))
  },

  async updateUser(
    id: string,
    patch: {
      firstName?: string
      lastName?: string
      phone?: string
      roleSlug?: string
      status?: string
      password?: string
    },
  ): Promise<AdminUser> {
    const payload: AdminUserUpdateInput = {
      first_name: patch.firstName,
      last_name: patch.lastName,
      phone: patch.phone,
      role_slug: patch.roleSlug,
      status: patch.status,
      password: patch.password || undefined,
    }
    return mapUser(await usersApi.updateUser(id, payload))
  },

  async removeUser(id: string): Promise<void> {
    await usersApi.deleteUser(id)
  },

  async updateRole(
    id: string,
    patch: { name?: string; description?: string; permissionKeys?: string[] },
  ): Promise<AdminRole> {
    return mapRole(
      await usersApi.updateRole(id, {
        name: patch.name,
        description: patch.description,
        permission_keys: patch.permissionKeys,
      }),
    )
  },
}
