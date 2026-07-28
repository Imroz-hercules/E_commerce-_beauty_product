import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils'
import { ButtonLoader } from '@/components/common/ButtonLoader'

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  fullWidth?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover focus-visible:ring-primary',
  secondary: 'bg-secondary text-white hover:bg-secondary-hover focus-visible:ring-secondary',
  outline:
    'border border-text/20 bg-transparent text-text hover:border-text hover:bg-text hover:text-white focus-visible:ring-primary',
  ghost: 'bg-transparent text-text hover:bg-gray-100 focus-visible:ring-primary',
  danger: 'bg-danger text-white hover:opacity-90 focus-visible:ring-danger',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-xs tracking-[0.14em] uppercase',
  md: 'h-11 px-6 text-xs tracking-[0.16em] uppercase',
  lg: 'h-12 px-8 text-xs tracking-[0.18em] uppercase sm:px-10',
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className,
  disabled,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-none font-medium transition-[background-color,opacity,transform,border-color,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {isLoading ? <ButtonLoader /> : leftIcon}
      {children}
      {!isLoading ? rightIcon : null}
    </button>
  )
}
