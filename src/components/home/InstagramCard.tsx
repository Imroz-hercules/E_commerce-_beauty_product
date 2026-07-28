import type { InstagramItem } from '@/types'
import { LazyImage } from '@/components/common/LazyImage'
import { cn } from '@/utils'

interface InstagramCardProps {
  item: InstagramItem
  className?: string
}

export function InstagramCard({ item, className }: InstagramCardProps) {
  return (
    <a
      href={item.href}
      target="_blank"
      rel="noreferrer"
      className={cn('group relative block aspect-square overflow-hidden', className)}
      aria-label={item.alt}
    >
      <LazyImage
        src={item.image}
        alt={item.alt}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-secondary/0 transition-colors duration-300 group-hover:bg-secondary/35" />
    </a>
  )
}
