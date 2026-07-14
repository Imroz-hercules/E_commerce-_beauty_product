import { STORAGE_KEYS } from '@/constants'
import { authApi } from '@/api/auth'
import type {
  AuthCredentials,
  AuthServiceResult,
  AuthSession,
  RegisterPayload,
} from '@/types'

function persistPendingEmail(email: string) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEYS.PENDING_EMAIL, email)
}

export function getPendingEmail(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(STORAGE_KEYS.PENDING_EMAIL)
}

export function clearPendingEmail() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(STORAGE_KEYS.PENDING_EMAIL)
}

function persistResetToken(token: string) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEYS.PENDING_EMAIL + '_reset_token', token)
}

export function getResetToken(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(STORAGE_KEYS.PENDING_EMAIL + '_reset_token')
}

export function clearResetToken() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(STORAGE_KEYS.PENDING_EMAIL + '_reset_token')
}

export const authService = {
  async login(credentials: AuthCredentials): Promise<AuthServiceResult<AuthSession>> {
    return authApi.login(credentials)
  },

  /**
   * Register stores session when backend returns tokens (email_verified may be false).
   */
  async register(payload: RegisterPayload): Promise<AuthServiceResult<AuthSession>> {
    const result = await authApi.register(payload)
    if (result.success && result.data) {
      persistPendingEmail(payload.email)
    }
    return result
  },

  async logout(refreshToken?: string | null): Promise<AuthServiceResult> {
    if (!refreshToken) {
      return { success: true, message: 'Signed out' }
    }
    try {
      return await authApi.logout(refreshToken)
    } catch {
      return { success: true, message: 'Signed out' }
    }
  },

  async forgotPassword(email: string): Promise<AuthServiceResult<{ email: string; resetToken?: string }>> {
    const result = await authApi.forgotPassword(email)
    if (result.success) {
      persistPendingEmail(email)
      if (result.data?.resetToken) {
        persistResetToken(result.data.resetToken)
      }
    }
    return result
  },

  async resetPassword(
    _email: string,
    password: string,
    token?: string,
  ): Promise<AuthServiceResult> {
    const resetToken = token || getResetToken()
    if (!resetToken) {
      return {
        success: false,
        message: 'Reset token missing. Request a new password reset link.',
      }
    }
    const result = await authApi.resetPassword(resetToken, password)
    if (result.success) {
      clearPendingEmail()
      clearResetToken()
    }
    return result
  },

  /** Soft-pass OTP when backend issues tokens at register (no OTP required). */
  async verifyOTP(_email: string, _otp: string): Promise<AuthServiceResult> {
    return { success: true, message: 'Verified' }
  },

  async resendOTP(email: string): Promise<AuthServiceResult> {
    persistPendingEmail(email)
    return { success: true, message: 'If an account exists, a new code was sent.' }
  },

  async verifyEmail(_email: string): Promise<AuthServiceResult> {
    clearPendingEmail()
    return { success: true, message: 'Email verified' }
  },

  async me() {
    return authApi.me()
  },
}
