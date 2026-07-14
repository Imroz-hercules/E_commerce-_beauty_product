import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { cn } from '@/utils'

interface NewsletterProps {
  className?: string
  variant?: 'section' | 'footer'
}

export function Newsletter({ className, variant = 'section' }: NewsletterProps) {
  const [email, setEmail] = useState('')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setEmail('')
  }

  return (
    <div className={cn(variant === 'section' && 'text-center', className)}>
      {variant === 'section' ? (
        <>
          <h2 className="font-display text-3xl font-semibold text-text md:text-4xl">
            Stay in the glow
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-text-muted">
            New arrivals, ritual tips, and exclusive offers — delivered gently to your inbox.
          </p>
        </>
      ) : (
        <>
          <h3 className="font-display text-sm font-semibold text-text">Newsletter</h3>
          <p className="mt-2 text-sm text-text-muted">Beauty notes, not noise.</p>
        </>
      )}
      <form
        onSubmit={handleSubmit}
        className={cn(
          'mt-6 flex flex-col gap-3 sm:flex-row',
          variant === 'section' && 'mx-auto max-w-lg',
        )}
      >
        <Input
          type="email"
          name="email"
          required
          placeholder="Enter your email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-label="Email address"
          className="flex-1"
        />
        <div className="hover-scale">
          <Button type="submit" fullWidth={variant === 'footer'} className="sm:w-auto">
            Subscribe
          </Button>
        </div>
      </form>
    </div>
  )
}
