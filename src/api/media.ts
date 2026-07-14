import { apiClient } from './client'
import { ApiErrorHandler } from './errors'
import type { ApiEnvelope } from './types'

export interface UploadedImage {
  url: string
  filename: string
  contentType: string
  folder: string
}

export const mediaApi = {
  async uploadImage(file: File, folder = 'banners'): Promise<UploadedImage> {
    const body = new FormData()
    body.append('file', file)
    body.append('folder', folder)
    const { data } = await apiClient.post<
      ApiEnvelope<{ url: string; filename: string; content_type: string; folder: string }>
    >('/media/upload', body)
    if (!data.success || !data.data) {
      throw ApiErrorHandler.toApiError(new Error(data.message || 'Upload failed'))
    }
    return {
      url: data.data.url,
      filename: data.data.filename,
      contentType: data.data.content_type,
      folder: data.data.folder,
    }
  },
}
