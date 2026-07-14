/**
 * Image URL helpers and local file upload for admin forms.
 */
import { mediaApi } from '@/api/media'
import { env } from '@/config/env'

function apiOrigin(): string {
  return env.apiBaseUrl.replace(/\/api\/v1\/?$/, '')
}

export const imageService = {
  resolveUrl(url: string | null | undefined): string {
    if (!url) return ''
    const trimmed = url.trim()
    if (!trimmed) return ''
    if (
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('data:') ||
      trimmed.startsWith('blob:')
    ) {
      return trimmed
    }
    if (trimmed.startsWith('/')) {
      return `${apiOrigin()}${trimmed}`
    }
    return trimmed
  },

  validateUrl(url: string): boolean {
    const trimmed = url.trim()
    if (!trimmed) return false
    try {
      if (trimmed.startsWith('/')) return true
      const parsed = new URL(trimmed)
      return parsed.protocol === 'http:' || parsed.protocol === 'https:'
    } catch {
      return false
    }
  },

  async upload(file: File, folder = 'banners'): Promise<string> {
    const result = await mediaApi.uploadImage(file, folder)
    return result.url
  },
}
