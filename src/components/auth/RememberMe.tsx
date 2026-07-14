import { forwardRef, useId, type InputHTMLAttributes } from 'react'
import { cn } from '@/utils'

interface RememberMeProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
}

export const RememberMe = forwardRef<HTMLInputElement, RememberMeProps>(function RememberMe(
  { label = 'Remember me', className, id, ...props },
  ref,
) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <label htmlFor={inputId} className={cn('inline-flex cursor-pointer items-center gap-2 text-sm text-text', className)}>
      <input
        ref={ref}
        id={inputId}
        type="checkbox"
        className="size-4 rounded border-border text-primary accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        {...props}
      />
      {label}
    </label>
  )
})
