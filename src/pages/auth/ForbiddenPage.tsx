import { Link } from 'react-router-dom'
import { ShieldOff } from 'lucide-react'
import { ROUTES } from '@/constants'
import { AuthHeader } from '@/components/auth'

export function ForbiddenPage() {
  return (
    <div
      className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center"
    >
      <div
        className="mb-6 flex size-24 items-center justify-center rounded-full bg-danger-light text-danger"
        aria-hidden="true"
      >
        <ShieldOff className="size-12" />
      </div>
      <p className="font-display text-6xl font-semibold text-text">403</p>
      <AuthHeader
        title="Unauthorized"
        description="You do not have permission to view this page. Return home or sign in with an authorized account."
        className="mb-6"
      />
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          to={ROUTES.HOME}
          className="inline-flex h-12 items-center justify-center rounded-md bg-primary px-6 text-base font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Go home
        </Link>
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex h-12 items-center justify-center rounded-md border border-border px-6 text-base font-medium text-text transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Login
        </Link>
      </div>
    </div>
  )
}
