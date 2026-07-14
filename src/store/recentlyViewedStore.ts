import { create } from 'zustand'
import { STORAGE_KEYS } from '@/constants'

interface RecentlyViewedState {
  slugs: string[]
  add: (slug: string) => void
  clear: () => void
}

function readSlugs(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const value = window.localStorage.getItem(STORAGE_KEYS.RECENTLY_VIEWED)
    if (!value) return []
    const parsed = JSON.parse(value) as unknown
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function writeSlugs(slugs: string[]) {
  window.localStorage.setItem(STORAGE_KEYS.RECENTLY_VIEWED, JSON.stringify(slugs))
}

export const useRecentlyViewedStore = create<RecentlyViewedState>((set, get) => ({
  slugs: typeof window === 'undefined' ? [] : readSlugs(),
  add: (slug) => {
    const next = [slug, ...get().slugs.filter((item) => item !== slug)].slice(0, 8)
    writeSlugs(next)
    set({ slugs: next })
  },
  clear: () => {
    writeSlugs([])
    set({ slugs: [] })
  },
}))
