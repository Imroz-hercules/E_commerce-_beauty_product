import axios from 'axios'
import { toast } from '@/store'
import type { ApiEnvelope } from './types'

export class ApiError extends Error {
  status?: number
  errors?: unknown[]
  envelope?: ApiEnvelope<unknown>

  constructor(message: string, options?: { status?: number; errors?: unknown[]; envelope?: ApiEnvelope<unknown> }) {
    super(message)
    this.name = 'ApiError'
    this.status = options?.status
    this.errors = options?.errors
    this.envelope = options?.envelope
  }
}

export const ApiErrorHandler = {
  extractMessage(error: unknown, fallback = 'Something went wrong'): string {
    if (axios.isAxiosError(error)) {
      const data = error.response?.data as ApiEnvelope<unknown> | undefined
      if (data?.message) return data.message
      if (typeof error.message === 'string' && error.message) return error.message
    }
    if (error instanceof ApiError) return error.message
    if (error instanceof Error && error.message) return error.message
    return fallback
  },

  toast(error: unknown, fallback?: string) {
    toast({
      title: this.extractMessage(error, fallback),
      variant: 'danger',
    })
  },

  toApiError(error: unknown): ApiError {
    if (error instanceof ApiError) return error
    if (axios.isAxiosError(error)) {
      const data = error.response?.data as ApiEnvelope<unknown> | undefined
      return new ApiError(data?.message || error.message || 'Request failed', {
        status: error.response?.status,
        errors: data?.errors,
        envelope: data,
      })
    }
    return new ApiError(this.extractMessage(error))
  },
}
