import { Link } from 'react-router-dom'
import type { Brand } from '@/types'
import { brandPath } from '@/constants'
import { LazyImage } from '@/components/common/LazyImage'
import { cn } from '@/utils'

interface BrandCardProps {
  brand: Brand
  className?: string
}

export function BrandCard({ brand, className }: BrandCardProps) {
  return (
    <div className={cn('hover-scale', className)}>
      <Link
        to={brandPath(brand.slug)}
        className="flex aspect-[5/3] items-center justify-center border border-border/80 bg-surface p-5 transition-colors hover:border-primary/30 hover:bg-primary-light/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        aria-label={`Shop ${brand.name}`}
      >
        <LazyImage
          src={brand.logo}
          alt={`${brand.name} logo`}
          className="max-h-16 w-full object-contain opacity-80 grayscale transition-all duration-300 hover:opacity-100 hover:grayscale-0"
        />
      </Link>
    </div>
  )
}
