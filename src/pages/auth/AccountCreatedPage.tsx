import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { ROUTES } from '@/constants'
import { AuthHeader } from '@/components/auth'

export function AccountCreatedPage() {
  return (
    <div
      className="space-y-6 text-center"
    >
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-success-light text-success">
        <CheckCircle2 className="size-9" aria-hidden="true" />
      </div>
      <AuthHeader
        title="Account created"
        description="Your BeautyStore account is ready. Sign in to start shopping."
        className="mb-0"
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex h-12 w-full items-center justify-center rounded-md bg-primary px-6 text-base font-medium text-white transition-[background-color,transform] hover:scale-[1.01] hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:w-auto"
        >
          Login
        </Link>
        <Link
          to={ROUTES.HOME}
          className="inline-flex h-12 w-full items-center justify-center rounded-md border border-border px-6 text-base font-medium text-text transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:w-auto"
        >
          Go home
        </Link>
      </div>
    </div>
  )
}
