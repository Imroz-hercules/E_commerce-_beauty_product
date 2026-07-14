import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { appConfig } from '@/config'
import { ROUTES, STORAGE_KEYS } from '@/constants'
import { useAuthStore } from '@/store/authStore'
import type { AuthSession } from '@/types'
import type { ApiEnvelope } from './types'

declare module 'axios' {
  export interface InternalAxiosRequestConfig {
    _retry?: boolean
  }
}

export const apiClient = axios.create({
  baseURL: appConfig.apiBaseUrl,
  timeout: appConfig.requestTimeoutMs,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

type QueueItem = {
  resolve: (token: string | null) => void
  reject: (error: unknown) => void
}

let isRefreshing = false
let failedQueue: QueueItem[] = []

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((item) => {
    if (error) item.reject(error)
    else item.resolve(token)
  })
  failedQueue = []
}

function updateStoredTokens(accessToken: string, refreshToken: string) {
  const state = useAuthStore.getState()
  useAuthStore.setState({ accessToken, refreshToken })

  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken)
  window.localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken)

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.AUTH_SESSION)
    if (!raw) return
    const session = JSON.parse(raw) as AuthSession
    const next: AuthSession = { ...session, accessToken, refreshToken }
    window.localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(next))
  } catch {
    // ignore corrupt session
  }

  void state
}

function clearSessionAndRedirect() {
  useAuthStore.getState().setSessionExpired()
  if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
    window.location.assign(ROUTES.LOGIN)
  }
}

apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    config.headers['X-Request-ID'] = crypto.randomUUID()
    // Let the browser set multipart boundary for FormData uploads
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      if (typeof config.headers.delete === 'function') {
        config.headers.delete('Content-Type')
      } else {
        delete (config.headers as Record<string, unknown>)['Content-Type']
      }
    }
    return config
  },
  (error: unknown) => Promise.reject(error),
)

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiEnvelope<unknown>>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig | undefined
    if (!originalRequest || error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error)
    }

    const url = originalRequest.url ?? ''
    if (url.includes('/auth/login') || url.includes('/auth/register') || url.includes('/auth/refresh')) {
      return Promise.reject(error)
    }

    const refreshToken = useAuthStore.getState().refreshToken
    if (!refreshToken) {
      clearSessionAndRedirect()
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: (token) => {
            if (token) {
              originalRequest.headers.Authorization = `Bearer ${token}`
            }
            resolve(apiClient(originalRequest))
          },
          reject,
        })
      })
    }

    originalRequest._retry = true
    isRefreshing = true

    try {
      const { data } = await axios.post<
        ApiEnvelope<{
          tokens: {
            access_token: string
            refresh_token: string
          }
        }>
      >(
        `${appConfig.apiBaseUrl}/auth/refresh`,
        { refresh_token: refreshToken },
        { headers: { 'Content-Type': 'application/json', Accept: 'application/json' } },
      )

      if (!data.success || !data.data?.tokens?.access_token) {
        throw new Error(data.message || 'Session refresh failed')
      }

      const tokens = data.data.tokens
      updateStoredTokens(tokens.access_token, tokens.refresh_token)
      processQueue(null, tokens.access_token)
      originalRequest.headers.Authorization = `Bearer ${tokens.access_token}`
      return apiClient(originalRequest)
    } catch (refreshError) {
      processQueue(refreshError, null)
      clearSessionAndRedirect()
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  },
)

export default apiClient
