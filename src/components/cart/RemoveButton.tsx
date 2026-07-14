import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils'

interface RemoveButtonProps {
  onClick: () => void
  label?: string
  className?: string
  variant?: 'icon' | 'button'
}

export function RemoveButton({
  onClick,
  label = 'Remove',
  className,
  variant = 'button',
}: RemoveButtonProps) {
  if (variant === 'icon') {
    return (
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className={cn(
          'rounded-md p-2 text-text-muted transition-colors hover:bg-danger-light hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger',
          className,
        )}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    )
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={cn('text-danger hover:bg-danger-light hover:text-danger', className)}
      leftIcon={<Trash2 className="h-3.5 w-3.5" />}
      onClick={onClick}
    >
      {label}
    </Button>
  )
}
