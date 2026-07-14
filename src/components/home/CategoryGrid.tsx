import type { Category } from '@/types'
import { CategoryCard } from './CategoryCard'
import { cn } from '@/utils'

interface CategoryGridProps {
  categories: Category[]
  className?: string
}

export function CategoryGrid({ categories, className }: CategoryGridProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-2 gap-3 min-[480px]:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6',
        className,
      )}
    >
      {categories.map((category) => (
        <CategoryCard key={category.id} category={category} />
      ))}
    </div>
  )
}
