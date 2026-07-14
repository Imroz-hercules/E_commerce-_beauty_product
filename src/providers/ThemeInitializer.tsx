import { useEffect } from 'react'
import { useThemeStore } from '@/store'

/** Applies theme structure (data-theme) on mount. Dark mode UI polish can come later. */
export function ThemeInitializer() {
  const mode = useThemeStore((state) => state.mode)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode)
  }, [mode])

  return null
}
