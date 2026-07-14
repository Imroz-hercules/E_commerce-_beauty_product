import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { ROUTES } from '@/constants'
import { AuthHeader } from '@/components/auth'
import { useAuthStore } from '@/store'

export function SessionExpiredPage() {
  const setSessionExpired = useAuthStore((s) => s.setSessionExpired)

  return (
    <div
      className="space-y-6 text-center"
    >
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-warning-light text-warning">
        <Clock className="size-9" aria-hidden="true" />
      </div>
      <AuthHeader
        title="Session expired"
        description="For your security, your session has ended. Please sign in again to continue."
        className="mb-0"
      />
      <Link
        to={ROUTES.LOGIN}
        onClick={() => setSessionExpired()}
        className="inline-flex h-12 w-full items-center justify-center rounded-md bg-primary px-6 text-base font-medium text-white transition-[background-color,transform] hover:scale-[1.01] hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        Login again
      </Link>
    </div>
  )
}
