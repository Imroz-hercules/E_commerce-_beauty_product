import { Sparkles } from 'lucide-react'
import { cn } from '@/utils'

interface AuthIllustrationProps {
  className?: string
  variant?: 'default' | 'success' | 'error' | 'lock'
}

const copy: Record<NonNullable<AuthIllustrationProps['variant']>, { title: string; text: string }> = {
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
        'relative hidden overflow-hidden rounded-lg bg-gradient-to-br from-primary/15 via-surface to-accent/20 p-8 lg:flex lg:flex-col lg:justify-end',
        className,
      )}
      aria-hidden="true"
    >
      <div className="absolute -right-10 -top-10 size-40 rounded-full bg-primary/20 blur-2xl" />
      <div className="absolute -bottom-16 left-8 size-48 rounded-full bg-accent/30 blur-3xl" />
      <div className="relative">
        <div className="mb-4 inline-flex size-12 items-center justify-center rounded-full bg-primary text-white">
          <Sparkles className="size-6" />
        </div>
        <p className="font-display text-2xl font-semibold text-text">{content.title}</p>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-muted">{content.text}</p>
      </div>
    </div>
  )
}
