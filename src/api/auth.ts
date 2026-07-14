import { apiClient } from './client'
import { ApiErrorHandler } from './errors'
import type { ApiEnvelope } from './types'
import type { AuthCredentials, AuthServiceResult, AuthSession, AuthUser, RegisterPayload } from '@/types'

interface BackendRole {
  id?: string
  name?: string
  slug?: string
  role_type?: string
}

interface BackendUser {
  id: string
  email: string
  first_name?: string
  last_name?: string
  phone?: string | null
  avatar_url?: string | null
  email_verified?: boolean
  role?: BackendRole | null
  /** Backend sends role slugs as strings, e.g. ["admin"]. */
  roles?: Array<string | BackendRole>
  permissions?: string[]
}

interface BackendTokens {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

interface AuthData {
  user: BackendUser
  tokens: BackendTokens
}

const ADMIN_ROLE_SLUGS = new Set(['admin', 'manager', 'inventory', 'marketing', 'support'])

function resolveRoleSlug(user: BackendUser): string {
  if (user.role?.slug) return user.role.slug
  const first = user.roles?.[0]
  if (typeof first === 'string' && first.trim()) return first
  if (first && typeof first === 'object' && first.slug) return first.slug
  if (user.role?.role_type) return user.role.role_type
  return 'customer'
}

export function mapBackendUser(user: BackendUser): AuthUser {
  const normalized = resolveRoleSlug(user).toLowerCase()
  const role: AuthUser['role'] = ADMIN_ROLE_SLUGS.has(normalized)
    ? (normalized as AuthUser['role'])
    : 'customer'

  return {
    id: user.id,
    firstName: user.first_name ?? '',
    lastName: user.last_name ?? '',
    email: user.email,
    mobile: user.phone ?? '',
    role,
    emailVerified: Boolean(user.email_verified),
    avatar: user.avatar_url ?? undefined,
    permissions: user.permissions ?? [],
  }
}

export function mapAuthSession(
  data: AuthData,
  rememberMe = false,
): AuthSession {
  return {
    user: mapBackendUser(data.user),
    accessToken: data.tokens.access_token,
    refreshToken: data.tokens.refresh_token,
    rememberMe,
  }
}

async function unwrapAuth(
  promise: Promise<{ data: ApiEnvelope<AuthData> }>,
  rememberMe = false,
): Promise<AuthServiceResult<AuthSession>> {
  try {
    const { data } = await promise
    if (!data.success || !data.data) {
      return { success: false, message: data.message || 'Request failed' }
    }
    return {
      success: true,
      message: data.message || 'OK',
      data: mapAuthSession(data.data, rememberMe),
    }
  } catch (error) {
    return { success: false, message: ApiErrorHandler.extractMessage(error) }
  }
}

export const authApi = {
  login(credentials: AuthCredentials) {
    return unwrapAuth(
      apiClient.post('/auth/login', {
        email: credentials.email,
        password: credentials.password,
      }),
      Boolean(credentials.rememberMe),
    )
  },

  register(payload: RegisterPayload) {
    return unwrapAuth(
      apiClient.post('/auth/register', {
        name: `${payload.firstName} ${payload.lastName}`.trim(),
        email: payload.email,
        password: payload.password,
        phone: payload.mobile || undefined,
      }),
      false,
    )
  },

  async logout(refreshToken: string): Promise<AuthServiceResult> {
    try {
      const { data } = await apiClient.post<ApiEnvelope<{ detail?: string }>>('/auth/logout', {
        refresh_token: refreshToken,
      })
      return { success: data.success, message: data.message || 'Signed out' }
    } catch (error) {
      return { success: false, message: ApiErrorHandler.extractMessage(error) }
    }
  },

  refresh(refreshToken: string) {
    return unwrapAuth(apiClient.post('/auth/refresh', { refresh_token: refreshToken }))
  },

  async me(): Promise<AuthServiceResult<AuthUser>> {
    try {
      const { data } = await apiClient.get<ApiEnvelope<BackendUser>>('/auth/me')
      if (!data.success || !data.data) {
        return { success: false, message: data.message || 'Failed to load profile' }
      }
      return {
        success: true,
        message: data.message || 'OK',
        data: mapBackendUser(data.data),
      }
    } catch (error) {
      return { success: false, message: ApiErrorHandler.extractMessage(error) }
    }
  },

  async forgotPassword(email: string): Promise<AuthServiceResult<{ email: string; resetToken?: string }>> {
    try {
      const { data } = await apiClient.post<
        ApiEnvelope<{ detail?: string; reset_token?: string }>
      >('/auth/forgot-password', { email })
      if (!data.success) {
        return { success: false, message: data.message || 'Request failed' }
      }
      return {
        success: true,
        message: data.message || 'Reset instructions sent',
        data: {
          email,
          resetToken: data.data?.reset_token,
        },
      }
    } catch (error) {
      return { success: false, message: ApiErrorHandler.extractMessage(error) }
    }
  },

  async resetPassword(token: string, password: string): Promise<AuthServiceResult> {
    try {
      const { data } = await apiClient.post<ApiEnvelope<{ detail?: string }>>('/auth/reset-password', {
        token,
        password,
      })
      return { success: data.success, message: data.message || 'Password updated' }
    } catch (error) {
      return { success: false, message: ApiErrorHandler.extractMessage(error) }
    }
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<AuthServiceResult> {
    try {
      const { data } = await apiClient.post<ApiEnvelope<{ detail?: string }>>('/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
      })
      return { success: data.success, message: data.message || 'Password changed' }
    } catch (error) {
      return { success: false, message: ApiErrorHandler.extractMessage(error) }
    }
  },
}
