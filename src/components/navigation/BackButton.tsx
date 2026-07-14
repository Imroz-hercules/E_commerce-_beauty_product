import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils'

interface BackButtonProps {
  label?: string
  className?: string
  fallbackHref?: string
}

export function BackButton({ label = 'Back', className, fallbackHref }: BackButtonProps) {
  const navigate = useNavigate()

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={cn('-ml-2 w-fit text-text-muted', className)}
      onClick={() => {
        if (window.history.length > 1) {
          navigate(-1)
          return
        }
        if (fallbackHref) {
          navigate(fallbackHref)
        }
      }}
      leftIcon={<ArrowLeft className="h-4 w-4" />}
    >
      {label}
    </Button>
  )
}
