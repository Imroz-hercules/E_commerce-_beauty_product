import { apiClient } from './client'
import { ApiErrorHandler } from './errors'
import type { ApiEnvelope } from './types'

export interface Setting {
  id: string
  key: string
  value: string | null
  groupName: string
  description?: string
  valueType?: string
  updatedAt?: string
}

function mapSetting(raw: Record<string, unknown>): Setting {
  return {
    id: String(raw.id),
    key: String(raw.key ?? ''),
    value: raw.value == null ? null : String(raw.value),
    groupName: String(raw.group_name ?? ''),
    description: raw.description ? String(raw.description) : undefined,
    valueType: raw.value_type ? String(raw.value_type) : undefined,
    updatedAt: raw.updated_at ? String(raw.updated_at) : undefined,
  }
}

export const settingsApi = {
  async list(): Promise<Setting[]> {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>[]>>('/settings')
    return (data.data ?? []).map(mapSetting)
  },

  async getGroup(group: string): Promise<Setting[]> {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>[]>>(`/settings/${group}`)
    return (data.data ?? []).map(mapSetting)
  },

  async update(values: Record<string, string | null>, groupName?: string): Promise<Setting[]> {
    const { data } = await apiClient.put<ApiEnvelope<Record<string, unknown>[]>>('/settings', {
      values,
      group_name: groupName,
    })
    if (!data.success) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return (data.data ?? []).map(mapSetting)
  },
}
