import { create } from 'zustand'
import type { ThemeMode } from '@/types'
import { STORAGE_KEYS } from '@/constants'

interface ThemeState {
  mode: ThemeMode
  setMode: (mode: ThemeMode) => void
  toggleMode: () => void
}

function getInitialMode(): ThemeMode {
  if (typeof window === 'undefined') return 'light'
  const stored = window.localStorage.getItem(STORAGE_KEYS.THEME)
  return stored === 'dark' ? 'dark' : 'light'
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: getInitialMode(),
  setMode: (mode) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEYS.THEME, mode)
      document.documentElement.setAttribute('data-theme', mode)
    }
    set({ mode })
  },
  toggleMode: () => {
    const next = get().mode === 'light' ? 'dark' : 'light'
    get().setMode(next)
  },
}))
