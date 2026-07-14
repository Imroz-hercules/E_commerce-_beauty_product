import { Link } from 'react-router-dom'
import type { Collection } from '@/types'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils'

interface CollectionCardProps {
  collection: Collection
  className?: string
}

export function CollectionCard({ collection, className }: CollectionCardProps) {
  return (
    <article
      className={cn(
        'group hover-lift relative min-h-[360px] overflow-hidden md:min-h-[420px]',
        className,
      )}
    >
      <img
        src={collection.image}
        alt={collection.title}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        loading="lazy"
        decoding="async"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-secondary/85 via-secondary/35 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
        <h3 className="font-display text-2xl font-semibold text-white">{collection.title}</h3>
        <p className="mt-2 max-w-sm text-sm text-white/85">{collection.description}</p>
        <Link to={collection.href} className="mt-5 inline-block">
          <Button type="button" variant="outline" className="border-white text-white hover:bg-white hover:text-secondary">
            Shop now
          </Button>
        </Link>
      </div>
    </article>
  )
}
