import { Link } from 'react-router-dom'
import type { Category } from '@/types'
import { categoryPath } from '@/constants'
import { LazyImage } from '@/components/common/LazyImage'
import { cn } from '@/utils'

interface CategoryCardProps {
  category: Category
  className?: string
}

export function CategoryCard({ category, className }: CategoryCardProps) {
  return (
    <div className={cn(className)}>
      <Link
        to={categoryPath(category.slug)}
        className="group relative block aspect-[3/4] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <LazyImage
          src={category.image}
          alt={category.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111]/70 via-[#111]/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
          <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-white sm:text-xl">
            {category.name}
          </h3>
          {category.productCount != null ? (
            <p className="mt-1 text-[11px] tracking-wide text-white/70 sm:text-xs">
              {category.productCount} products
            </p>
          ) : null}
        </div>
      </Link>
    </div>
  )
}
