import { create } from 'zustand'
import { STORAGE_KEYS } from '@/constants'
import { authService, clearPendingEmail } from '@/services/auth'
import type {
  AuthCredentials,
  AuthSession,
  AuthUser,
  RegisterPayload,
} from '@/types'

interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  rememberMe: boolean
  hydrated: boolean
  hydrate: () => void
  login: (credentials: AuthCredentials) => Promise<boolean>
  register: (payload: RegisterPayload) => Promise<boolean>
  logout: () => Promise<void>
  clearError: () => void
  setSessionExpired: () => void
  setSession: (session: AuthSession) => void
  refreshProfile: () => Promise<void>
}

function readSession(): AuthSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.AUTH_SESSION)
    if (!raw) return null
    return JSON.parse(raw) as AuthSession
  } catch {
    return null
  }
}

function persistSession(session: AuthSession | null) {
  if (typeof window === 'undefined') return
  if (!session) {
    window.localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION)
    window.localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
    window.localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
    window.localStorage.removeItem(STORAGE_KEYS.USER)
    window.localStorage.removeItem(STORAGE_KEYS.REMEMBER_ME)
    return
  }

  window.localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session))
  window.localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.accessToken)
  window.localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, session.refreshToken)
  window.localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(session.user))
  window.localStorage.setItem(STORAGE_KEYS.REMEMBER_ME, String(session.rememberMe))
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  rememberMe: false,
  hydrated: false,

  hydrate: () => {
    const session = readSession()
    if (!session) {
      set({ hydrated: true })
      return
    }
    set({
      user: session.user,
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      rememberMe: session.rememberMe,
      isAuthenticated: true,
      hydrated: true,
      error: null,
    })
  },

  clearError: () => set({ error: null }),

  setSession: (session) => {
    persistSession(session)
    set({
      user: session.user,
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      rememberMe: session.rememberMe,
      isAuthenticated: true,
      error: null,
    })
  },

  refreshProfile: async () => {
    const { accessToken, refreshToken, rememberMe, isAuthenticated } = get()
    if (!isAuthenticated || !accessToken) return
    const result = await authService.me()
    if (!result.success || !result.data) return
    const session: AuthSession = {
      user: result.data,
      accessToken,
      refreshToken: refreshToken ?? '',
      rememberMe,
    }
    persistSession(session)
    set({ user: result.data, error: null })
  },

  setSessionExpired: () => {
    persistSession(null)
    clearPendingEmail()
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      rememberMe: false,
      error: 'Your session has expired. Please sign in again.',
    })
  },

  login: async (credentials) => {
    set({ isLoading: true, error: null })
    const result = await authService.login(credentials)
    if (!result.success || !result.data) {
      set({ isLoading: false, error: result.message, isAuthenticated: false })
      return false
    }

    persistSession(result.data)
    set({
      user: result.data.user,
      accessToken: result.data.accessToken,
      refreshToken: result.data.refreshToken,
      rememberMe: result.data.rememberMe,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    })
    return true
  },

  register: async (payload) => {
    set({ isLoading: true, error: null })
    const result = await authService.register(payload)
    if (!result.success || !result.data) {
      set({ isLoading: false, error: result.message })
      return false
    }

    persistSession(result.data)
    set({
      user: result.data.user,
      accessToken: result.data.accessToken,
      refreshToken: result.data.refreshToken,
      rememberMe: result.data.rememberMe,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    })
    return true
  },

  logout: async () => {
    set({ isLoading: true })
    const refreshToken = get().refreshToken
    await authService.logout(refreshToken)
    persistSession(null)
    clearPendingEmail()
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      rememberMe: false,
      isLoading: false,
      error: null,
    })
  },
}))

export function ensureAuthHydrated() {
  const state = useAuthStore.getState()
  if (!state.hydrated) state.hydrate()
}
