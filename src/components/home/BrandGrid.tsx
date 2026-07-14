import type { Brand } from '@/types'
import { BrandCard } from './BrandCard'
import { cn } from '@/utils'

interface BrandGridProps {
  brands: Brand[]
  className?: string
}

export function BrandGrid({ brands, className }: BrandGridProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-2 gap-3 min-[480px]:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 lg:gap-4',
        className,
      )}
    >
      {brands.map((brand) => (
        <BrandCard key={brand.id} brand={brand} />
      ))}
    </div>
  )
}
