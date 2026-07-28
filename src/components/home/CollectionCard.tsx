import { Link } from 'react-router-dom'
import type { Collection } from '@/types'
import { Button } from '@/components/ui/Button'
import { LazyImage } from '@/components/common/LazyImage'
import { cn } from '@/utils'

interface CollectionCardProps {
  collection: Collection
  className?: string
}

export function CollectionCard({ collection, className }: CollectionCardProps) {
  return (
    <article
      className={cn('group relative min-h-[280px] overflow-hidden sm:min-h-[360px] md:min-h-[420px]', className)}
    >
      <LazyImage
        src={collection.image}
        alt={collection.title}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#2a2428]/80 via-[#2a2428]/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 md:p-8">
        <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-white sm:text-2xl">
          {collection.title}
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/80">{collection.description}</p>
        <Link to={collection.href} className="mt-5 inline-block hover-scale sm:mt-6">
          <Button
            type="button"
            variant="outline"
            className="border-white/70 text-white hover:border-white hover:bg-white hover:text-secondary"
          >
            Shop now
          </Button>
        </Link>
      </div>
    </article>
  )
}
