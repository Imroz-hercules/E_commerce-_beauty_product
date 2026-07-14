import { apiClient } from './client'
import { ApiErrorHandler } from './errors'
import type { ApiEnvelope } from './types'

export interface BackendPermission {
  id: string
  key: string
  label: string
  module: string
  description?: string | null
}

export interface BackendRole {
  id: string
  name: string
  slug: string
  description?: string | null
  role_type: string
  permissions: string[]
  user_count: number
  is_active?: boolean
}

export interface BackendAdminUser {
  id: string
  email: string
  first_name: string
  last_name: string
  phone?: string | null
  avatar_url?: string | null
  status: string
  role_id?: string | null
  role_slug?: string | null
  role_name?: string | null
  email_verified?: boolean
  last_login_at?: string | null
  created_at?: string | null
  is_active?: boolean
}

export interface AdminUserCreateInput {
  email: string
  password: string
  first_name: string
  last_name: string
  phone?: string
  role_slug: string
  status?: string
}

export interface AdminUserUpdateInput {
  first_name?: string
  last_name?: string
  phone?: string | null
  avatar_url?: string | null
  role_slug?: string
  status?: string
  password?: string
}

export interface RoleUpdateInput {
  name?: string
  description?: string | null
  permission_keys?: string[]
}

export const usersApi = {
  async listUsers(params?: {
    page?: number
    page_size?: number
    search?: string
    role_slug?: string
    status?: string
  }): Promise<BackendAdminUser[]> {
    const { data } = await apiClient.get<ApiEnvelope<BackendAdminUser[]>>('/users', { params })
    return data.data ?? []
  },

  async createUser(payload: AdminUserCreateInput): Promise<BackendAdminUser> {
    const { data } = await apiClient.post<ApiEnvelope<BackendAdminUser>>('/users', payload)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Create failed'))
    return data.data
  },

  async updateUser(id: string, payload: AdminUserUpdateInput): Promise<BackendAdminUser> {
    const { data } = await apiClient.put<ApiEnvelope<BackendAdminUser>>(`/users/${id}`, payload)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Update failed'))
    return data.data
  },

  async deleteUser(id: string): Promise<void> {
    const { data } = await apiClient.delete<ApiEnvelope<null>>(`/users/${id}`)
    if (!data.success) throw ApiErrorHandler.toApiError(new Error(data.message || 'Delete failed'))
  },

  async listRoles(includeCustomer = false): Promise<BackendRole[]> {
    const { data } = await apiClient.get<ApiEnvelope<BackendRole[]>>('/users/roles', {
      params: { include_customer: includeCustomer },
    })
    return data.data ?? []
  },

  async updateRole(id: string, payload: RoleUpdateInput): Promise<BackendRole> {
    const { data } = await apiClient.put<ApiEnvelope<BackendRole>>(`/users/roles/${id}`, payload)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Update failed'))
    return data.data
  },

  async listPermissions(): Promise<BackendPermission[]> {
    const { data } = await apiClient.get<ApiEnvelope<BackendPermission[]>>('/users/permissions')
    return data.data ?? []
  },
}
