import { Link } from 'react-router-dom'
import type { Category } from '@/types'
import { categoryPath } from '@/constants'
import { cn } from '@/utils'

interface CategoryCardProps {
  category: Category
  className?: string
}

export function CategoryCard({ category, className }: CategoryCardProps) {
  return (
    <div className={cn('hover-lift', className)}>
      <Link
        to={categoryPath(category.slug)}
        className="group relative block aspect-[4/5] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <img
          src={category.image}
          alt={category.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 via-secondary/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="font-display text-lg font-semibold text-white">{category.name}</h3>
          {category.productCount != null ? (
            <p className="mt-1 text-xs text-white/80">{category.productCount} products</p>
          ) : null}
        </div>
      </Link>
    </div>
  )
}
