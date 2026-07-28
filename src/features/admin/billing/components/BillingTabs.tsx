import { NavLink, useLocation } from 'react-router-dom'
import { ROUTES } from '@/constants'
import { cn } from '@/utils'

const tabs = [
  { label: 'POS Billing', href: ROUTES.ADMIN_BILLING_POS },
  { label: 'Quick Payment', href: ROUTES.ADMIN_BILLING_QUICK },
  { label: 'Sales History', href: ROUTES.ADMIN_BILLING_HISTORY },
]

export function BillingTabs() {
  const location = useLocation()

  return (
    <div className="min-w-0 border-b border-border print:hidden">
      <nav className="-mb-px flex gap-4 overflow-x-auto sm:gap-6" aria-label="Billing tabs">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.href
          return (
            <NavLink
              key={tab.href}
              to={tab.href}
              className={cn(
                'shrink-0 border-b-2 px-1 py-3 text-sm font-medium whitespace-nowrap transition-colors',
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text-muted hover:border-gray-300 hover:text-text',
              )}
            >
              {tab.label}
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
