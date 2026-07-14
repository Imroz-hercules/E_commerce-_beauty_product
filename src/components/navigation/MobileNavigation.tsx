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
    <nav className="flex flex-col gap-1" aria-label="Mobile">
      {items.map((item) => (
        <NavLink
          key={item.href}
          to={item.href}
          end={item.href === ROUTES.HOME}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'rounded-md px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:bg-gray-100 hover:text-primary',
              isActive && 'bg-primary-light text-primary-dark',
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
      <NavLink
        to={ROUTES.WISHLIST}
        onClick={onNavigate}
        className="rounded-md px-3 py-2 text-sm font-medium text-text-muted hover:bg-gray-100"
      >
        Wishlist
      </NavLink>
      <NavLink
        to={ROUTES.LOGIN}
        onClick={onNavigate}
        className="rounded-md px-3 py-2 text-sm font-medium text-text-muted hover:bg-gray-100"
      >
        Sign in
      </NavLink>
    </nav>
  )
}
