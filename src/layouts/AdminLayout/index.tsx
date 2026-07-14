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
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={titleFromPath(location.pathname)} onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
        <footer className="border-t border-border px-4 py-3 text-center text-xs text-text-muted md:px-6">
          BeautyStore Admin · Phase 7a core commerce
        </footer>
      </div>
    </div>
  )
}
