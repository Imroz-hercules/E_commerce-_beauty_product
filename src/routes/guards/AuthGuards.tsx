import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { ROUTES } from '@/constants'
import { ensureAuthHydrated, useAuthStore } from '@/store/authStore'
import { Spinner } from '@/components/ui/Spinner'
import { hasAdminAccess } from '@/utils/authAccess'

ensureAuthHydrated()

function AuthGate({ children }: { children: ReactNode }) {
  const hydrated = useAuthStore((s) => s.hydrated)
  if (!hydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-live="polite">
        <Spinner />
        <span className="sr-only">Loading session…</span>
      </div>
    )
  }
  return children
}

/** Public routes — always accessible. */
export function PublicRoute() {
  return (
    <AuthGate>
      <Outlet />
    </AuthGate>
  )
}

/** Guest-only routes — redirect authenticated users away from login/register. */
export function GuestRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const location = useLocation()

  return (
    <AuthGate>
      {isAuthenticated ? (
        <Navigate to={(location.state as { from?: string } | null)?.from ?? ROUTES.HOME} replace />
      ) : (
        <Outlet />
      )}
    </AuthGate>
  )
}

/** Requires a signed-in user. */
export function PrivateRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const location = useLocation()

  return (
    <AuthGate>
      {isAuthenticated ? (
        <Outlet />
      ) : (
        <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname }} />
      )}
    </AuthGate>
  )
}

/** Requires admin role or admin.access permission. */
export function AdminRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  return (
    <AuthGate>
      {!isAuthenticated ? (
        <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname }} />
      ) : !hasAdminAccess(user) ? (
        <Navigate to={ROUTES.FORBIDDEN} replace />
      ) : (
        <Outlet />
      )}
    </AuthGate>
  )
}
