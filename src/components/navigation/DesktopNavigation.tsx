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
    <nav className="hidden items-center gap-5 xl:gap-7 lg:flex" aria-label="Main">
      {items.map((item) => (
        <NavLink
          key={item.href}
          to={item.href}
          end={item.href === ROUTES.HOME}
          className={({ isActive }) =>
            cn(
              'text-[11px] font-medium tracking-[0.14em] text-text-muted uppercase transition-colors hover:text-text',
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
