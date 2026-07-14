import type { ImgHTMLAttributes } from 'react'
import { cn } from '@/utils'

type AvatarSize = 'sm' | 'md' | 'lg'

interface AvatarProps extends ImgHTMLAttributes<HTMLImageElement> {
  name?: string
  size?: AvatarSize
}

const sizeClasses: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
}

function getInitials(name?: string): string {
  if (!name) return '?'
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function Avatar({ name, size = 'md', src, alt, className, ...props }: AvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt ?? name ?? 'Avatar'}
        className={cn('rounded-full object-cover', sizeClasses[size], className)}
        {...props}
      />
    )
  }

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-primary-light font-medium text-primary-dark',
        sizeClasses[size],
        className,
      )}
      aria-label={name ?? 'Avatar'}
    >
      {getInitials(name)}
    </span>
  )
}
