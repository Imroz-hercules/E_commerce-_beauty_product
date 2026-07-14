import { Link, Outlet } from 'react-router-dom'
import { APP_NAME, ROUTES } from '@/constants'
import { AuthIllustration } from '@/components/auth'

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light/40 via-background to-secondary-light/30 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center">
        <Link
          to={ROUTES.HOME}
          className="mb-8 font-display text-2xl font-semibold text-primary transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 md:text-3xl"
        >
          {APP_NAME}
        </Link>

        <div className="grid w-full gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <AuthIllustration className="min-h-[420px]" />
          <div
            className="relative w-full rounded-lg border border-border bg-surface p-6 shadow-md sm:p-8"
          >
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
