import { NavLink } from 'react-router-dom'
import { ROUTES } from '@/constants'
import { cn } from '@/utils'

interface NavItem {
  label: string
  href: string
}

interface DesktopNavigationProps {
  items: NavItem[]
}

export function DesktopNavigation({ items }: DesktopNavigationProps) {
  return (
    <nav className="hidden items-center gap-5 lg:flex" aria-label="Main">
      {items.map((item) => (
        <NavLink
          key={item.href}
          to={item.href}
          end={item.href === ROUTES.HOME}
          className={({ isActive }) =>
            cn(
              'text-sm font-medium text-text-muted transition-colors hover:text-primary',
              isActive && 'text-primary',
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
