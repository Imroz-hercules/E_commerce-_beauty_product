import { Check, X } from 'lucide-react'
import { getPasswordChecks, passwordStrengthScore } from '@/schemas/auth'
import { cn } from '@/utils'

interface PasswordStrengthProps {
  password: string
  className?: string
}

export function PasswordStrength({ password, className }: PasswordStrengthProps) {
  const checks = getPasswordChecks(password)
  const score = passwordStrengthScore(password)
  const labels = ['Weak', 'Fair', 'Good', 'Strong', 'Excellent'] as const

  return (
    <div className={cn('space-y-2', className)} aria-live="polite">
      <div className="flex gap-1" role="meter" aria-valuenow={score} aria-valuemin={0} aria-valuemax={5} aria-label="Password strength">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-1.5 flex-1 rounded-full bg-gray-200',
              i < score && score <= 2 && 'bg-danger',
              i < score && score === 3 && 'bg-warning',
              i < score && score >= 4 && 'bg-success',
            )}
          />
        ))}
      </div>
      <p className="text-xs text-text-muted">
        Strength: <span className="font-medium text-text">{password ? labels[Math.max(0, score - 1)] : '—'}</span>
      </p>
      <ul className="space-y-1">
        {checks.map((check) => (
          <li
            key={check.id}
            className={cn('flex items-center gap-1.5 text-xs', check.met ? 'text-success' : 'text-text-muted')}
          >
            {check.met ? <Check className="size-3.5" aria-hidden="true" /> : <X className="size-3.5" aria-hidden="true" />}
            {check.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
