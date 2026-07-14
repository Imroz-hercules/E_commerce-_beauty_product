import { Link } from 'react-router-dom'
import { Menu, Moon, Store, Sun } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants'
import { useThemeStore } from '@/store'

interface TopbarProps {
  title?: string
  onMenuClick: () => void
}

export function Topbar({ title = 'Admin Panel', onMenuClick }: TopbarProps) {
  const mode = useThemeStore((state) => state.mode)
  const toggleMode = useThemeStore((state) => state.toggleMode)

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] flex h-16 items-center justify-between gap-4 border-b border-border bg-surface px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="lg:hidden"
          aria-label="Open sidebar"
          onClick={onMenuClick}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <h1 className="font-display truncate text-lg font-semibold text-text">{title}</h1>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Link
          to={ROUTES.HOME}
          className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-sm font-medium text-text transition-colors hover:border-primary hover:bg-primary-light/40 hover:text-primary"
        >
          <Store className="h-4 w-4" />
          <span className="hidden sm:inline">View website</span>
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={toggleMode}
        >
          {mode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>
    </header>
  )
}
