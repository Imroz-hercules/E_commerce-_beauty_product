import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { ADMIN_NAVIGATION } from '@/constants'

function titleFromPath(pathname: string) {
  const match = ADMIN_NAVIGATION.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
  return match?.label ?? 'Admin Panel'
}

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="flex min-h-screen bg-background">
      <div className="print:hidden">
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((value) => !value)}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="print:hidden">
          <Topbar title={titleFromPath(location.pathname)} onMenuClick={() => setMobileOpen(true)} />
        </div>
        <main className="min-w-0 flex-1 overflow-x-hidden p-3 sm:p-4 md:p-6 print:p-0">
          <Outlet />
        </main>
        <footer className="border-t border-border px-4 py-3 text-center text-xs text-text-muted md:px-6 print:hidden">
          BeautyStore Admin · Phase 7a core commerce
        </footer>
      </div>
    </div>
  )
}
