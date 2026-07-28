import { NavLink } from 'react-router-dom'
import { ROUTES } from '@/constants'
import { cn } from '@/utils'

interface NavItem {
  label: string
  href: string
}

interface MobileNavigationProps {
  items: NavItem[]
  onNavigate?: () => void
}

export function MobileNavigation({ items, onNavigate }: MobileNavigationProps) {
  return (
    <nav className="flex flex-col" aria-label="Mobile">
      {items.map((item) => (
        <NavLink
          key={item.href}
          to={item.href}
          end={item.href === ROUTES.HOME}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'border-b border-border/60 py-3.5 text-[12px] font-medium tracking-[0.14em] text-text-muted uppercase transition-colors hover:text-text',
              isActive && 'text-text',
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
