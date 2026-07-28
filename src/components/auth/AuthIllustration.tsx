import { cn } from '@/utils'

interface AuthIllustrationProps {
  className?: string
  variant?: 'default' | 'success' | 'error' | 'lock'
}

const copy: Record<
  NonNullable<AuthIllustrationProps['variant']>,
  { title: string; text: string }
> = {
  default: {
    title: 'Beauty, signed in',
    text: 'Save your wishlist, track orders, and unlock member-only glow rituals.',
  },
  success: {
    title: 'You are all set',
    text: 'Your BeautyStore account is ready. Explore curated skincare and beauty finds.',
  },
  error: {
    title: 'Access limited',
    text: 'This area needs the right permissions. Return home or sign in with another account.',
  },
  lock: {
    title: 'Secure & private',
    text: 'Your session stays on this device. We never store real passwords in this demo.',
  },
}

export function AuthIllustration({ className, variant = 'default' }: AuthIllustrationProps) {
  const content = copy[variant]

  return (
    <div
      className={cn(
        'relative hidden overflow-hidden border border-border bg-primary-light/60 p-8 sm:p-10 lg:flex lg:flex-col lg:justify-end',
        className,
      )}
      aria-hidden="true"
    >
      <div className="relative">
        <p className="font-display text-3xl font-medium tracking-[-0.03em] text-text md:text-4xl">
          {content.title}
        </p>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-text-muted">{content.text}</p>
      </div>
    </div>
  )
}
