import { Link, Outlet } from 'react-router-dom'
import { APP_NAME, ROUTES } from '@/constants'
import { AuthIllustration } from '@/components/auth'

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center">
        <Link
          to={ROUTES.HOME}
          className="mb-8 font-display text-2xl font-medium tracking-[-0.02em] text-text transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:mb-10 sm:text-3xl md:text-4xl"
        >
          {APP_NAME}
        </Link>

        <div className="grid w-full gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <AuthIllustration className="min-h-[360px] sm:min-h-[420px]" />
          <div className="relative w-full border border-border bg-surface p-5 sm:p-8 md:p-9">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
