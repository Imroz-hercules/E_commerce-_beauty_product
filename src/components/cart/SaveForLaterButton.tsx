import { Bookmark } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils'

interface SaveForLaterButtonProps {
  onClick: () => void
  className?: string
}

export function SaveForLaterButton({ onClick, className }: SaveForLaterButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={cn(className)}
      leftIcon={<Bookmark className="h-3.5 w-3.5" />}
      onClick={onClick}
    >
      Save for later
    </Button>
  )
}
