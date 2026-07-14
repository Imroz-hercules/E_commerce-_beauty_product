import { cn } from '@/utils'

interface SocialLoginProps {
  onGoogleClick?: () => void
  className?: string
  disabled?: boolean
}

export function SocialLogin({ onGoogleClick, className, disabled }: SocialLoginProps) {
  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs uppercase tracking-wide text-text-muted">Or continue with</span>
        <div className="h-px flex-1 bg-border" />
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={onGoogleClick}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-border bg-surface text-sm font-medium text-text transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50"
        aria-label="Continue with Google (placeholder)"
      >
        <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M12 10.2v3.6h5.1c-.2 1.2-.9 2.2-1.9 2.9l3.1 2.4c1.8-1.7 2.8-4.1 2.8-7 0-.7-.1-1.3-.2-1.9H12z"
          />
          <path
            fill="#34A853"
            d="M5.3 14.3l-.8.6-2.7 2.1C3.4 20.1 7.4 22.5 12 22.5c2.7 0 5-.9 6.7-2.4l-3.1-2.4c-.9.6-2 1-3.6 1-2.8 0-5.1-1.9-6-4.4z"
          />
          <path
            fill="#4A90E2"
            d="M3.8 7c-.5 1-.8 2.1-.8 3.3s.3 2.3.8 3.3c0 .1 2.7-2.1 2.7-2.1-.2-.5-.3-1-.3-1.6 0-.5.1-1.1.3-1.6L3.8 7z"
          />
          <path
            fill="#FBBC05"
            d="M12 5.3c1.5 0 2.8.5 3.8 1.5l2.8-2.8C17 2.2 14.7 1.2 12 1.2 7.4 1.2 3.4 3.6 1.8 7l3.5 2.7C6.9 7.2 9.2 5.3 12 5.3z"
          />
        </svg>
        Google
      </button>
      <p className="text-center text-xs text-text-muted">Google sign-in is a UI placeholder for FastAPI OAuth later.</p>
    </div>
  )
}
