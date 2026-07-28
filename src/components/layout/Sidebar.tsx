import { NavLink, Link } from 'react-router-dom'
import type { ComponentType } from 'react'
import {
  BarChart3,
  Boxes,
  ChevronLeft,
  ChevronRight,
  FolderTree,
  Image,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Shield,
  ShoppingBag,
  Star,
  Store,
  Tag,
  TicketPercent,
  Users,
  Award,
  Receipt,
  Zap,
  History,
  Undo2,
} from 'lucide-react'
import { ADMIN_NAV_GROUPS, APP_NAME, ROUTES } from '@/constants'
import { cn } from '@/utils'
import { Button } from '@/components/ui/Button'
import { useAuthStore } from '@/store'

const iconMap: Record<string, ComponentType<{ className?: string }>> = {
  [ROUTES.ADMIN_DASHBOARD]: LayoutDashboard,
  [ROUTES.ADMIN_BILLING_POS]: Receipt,
  [ROUTES.ADMIN_BILLING_QUICK]: Zap,
  [ROUTES.ADMIN_BILLING_HISTORY]: History,
  [ROUTES.ADMIN_BILLING_RETURNS]: Undo2,
  [ROUTES.ADMIN_PRODUCTS]: Package,
  [ROUTES.ADMIN_CATEGORIES]: FolderTree,
  [ROUTES.ADMIN_BRANDS]: Award,
  [ROUTES.ADMIN_INVENTORY]: Boxes,
  [ROUTES.ADMIN_ORDERS]: ShoppingBag,
  [ROUTES.ADMIN_CUSTOMERS]: Users,
  [ROUTES.ADMIN_REVIEWS]: Star,
  [ROUTES.ADMIN_COUPONS]: TicketPercent,
  [ROUTES.ADMIN_BANNERS]: Image,
  [ROUTES.ADMIN_REPORTS]: BarChart3,
  [ROUTES.ADMIN_USERS]: Users,
  [ROUTES.ADMIN_ROLES]: Shield,
  [ROUTES.ADMIN_PERMISSIONS]: KeyRound,
  [ROUTES.ADMIN_SETTINGS]: Settings,
}

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
  mobileOpen: boolean
  onMobileClose: () => void
}

export function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  const logout = useAuthStore((s) => s.logout)

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-[var(--z-dropdown)] bg-dark/40 lg:hidden"
          aria-label="Close sidebar overlay"
          onClick={onMobileClose}
        />
      ) : null}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-[var(--z-sticky)] flex flex-col border-r border-border bg-surface transition-[width,transform] duration-300 lg:static lg:translate-x-0',
          collapsed ? 'lg:w-20' : 'lg:w-64',
          mobileOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full lg:translate-x-0',
        )}
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-border px-4">
          {!collapsed ? (
            <Link to={ROUTES.ADMIN_DASHBOARD} className="font-display text-lg font-semibold text-primary">
              {APP_NAME}
            </Link>
          ) : (
            <Link to={ROUTES.ADMIN_DASHBOARD} className="font-display text-lg font-semibold text-primary">
              B
            </Link>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="hidden lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={onToggle}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto p-3" aria-label="Admin">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.label}>
              {!collapsed ? (
                <p className="mb-1 px-3 text-[10px] font-semibold tracking-wider text-text-muted uppercase">
                  {group.label}
                </p>
              ) : null}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = iconMap[item.href] ?? Tag
                  return (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      onClick={onMobileClose}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:bg-gray-100 hover:text-text',
                          isActive && 'bg-primary-light text-primary-dark',
                          collapsed && 'lg:justify-center lg:px-2',
                        )
                      }
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className={cn(collapsed && 'lg:hidden')}>{item.label}</span>
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="space-y-1 border-t border-border p-3">
          <Link
            to={ROUTES.HOME}
            onClick={onMobileClose}
            className={cn(
              'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary-light/50',
              collapsed && 'lg:justify-center lg:px-2',
            )}
            title={collapsed ? 'View website' : undefined}
          >
            <Store className="h-4 w-4 shrink-0" />
            <span className={cn(collapsed && 'lg:hidden')}>View website</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              onMobileClose()
              void logout()
            }}
            className={cn(
              'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:bg-gray-100 hover:text-danger',
              collapsed && 'lg:justify-center lg:px-2',
            )}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className={cn(collapsed && 'lg:hidden')}>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}
