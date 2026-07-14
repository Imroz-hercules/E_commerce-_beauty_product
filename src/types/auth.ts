export type AuthRole =
  | 'customer'
  | 'admin'
  | 'manager'
  | 'inventory'
  | 'marketing'
  | 'support'

export interface AuthUser {
  id: string
  firstName: string
  lastName: string
  email: string
  mobile: string
  role: AuthRole
  emailVerified: boolean
  avatar?: string
  permissions?: string[]
}

export interface AuthSession {
  user: AuthUser
  accessToken: string
  refreshToken: string
  rememberMe: boolean
}

export interface AuthCredentials {
  email: string
  password: string
  rememberMe?: boolean
}

export interface RegisterPayload {
  firstName: string
  lastName: string
  email: string
  mobile: string
  password: string
  confirmPassword: string
  acceptTerms: boolean
}

export interface AuthServiceResult<T = void> {
  success: boolean
  message: string
  data?: T
}
