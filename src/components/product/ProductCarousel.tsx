import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Product } from '@/types'
import { ProductCard } from './ProductCard'
import { cn } from '@/utils'

interface ProductCarouselProps {
  products: Product[]
  className?: string
  /** Auto-advance interval in ms. Set 0 to disable. */
  autoPlayMs?: number
}

export function ProductCarousel({
  products,
  className,
  autoPlayMs = 3500,
}: ProductCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const [index, setIndex] = useState(0)
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const scrollToIndex = useCallback((next: number, behavior: ScrollBehavior = 'smooth') => {
    const root = scrollerRef.current
    if (!root) return
    const cards = root.querySelectorAll<HTMLElement>('[data-carousel-item]')
    const target = cards[next]
    if (!target) return
    const left = target.offsetLeft - (root.clientWidth - target.clientWidth) / 2
    root.scrollTo({ left: Math.max(0, left), behavior })
    setIndex(next)
  }, [])

  const goNext = useCallback(() => {
    if (!products.length) return
    const next = (index + 1) % products.length
    scrollToIndex(next)
  }, [index, products.length, scrollToIndex])

  const goPrev = useCallback(() => {
    if (!products.length) return
    const next = (index - 1 + products.length) % products.length
    scrollToIndex(next)
  }, [index, products.length, scrollToIndex])

  useEffect(() => {
    if (!autoPlayMs || paused || prefersReduced || products.length <= 1) return
    const timer = window.setInterval(goNext, autoPlayMs)
    return () => window.clearInterval(timer)
  }, [autoPlayMs, goNext, paused, prefersReduced, products.length])

  useEffect(() => {
    const root = scrollerRef.current
    if (!root) return

    const onScroll = () => {
      const cards = root.querySelectorAll<HTMLElement>('[data-carousel-item]')
      if (!cards.length) return
      const mid = root.scrollLeft + root.clientWidth / 2
      let closest = 0
      let best = Number.POSITIVE_INFINITY
      cards.forEach((card, i) => {
        const center = card.offsetLeft + card.clientWidth / 2
        const dist = Math.abs(center - mid)
        if (dist < best) {
          best = dist
          closest = i
        }
      })
      setIndex(closest)
    }

    root.addEventListener('scroll', onScroll, { passive: true })
    return () => root.removeEventListener('scroll', onScroll)
  }, [products.length])

  if (!products.length) return null

  return (
    <div
      className={cn('relative', className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false)
      }}
    >
      <div
        ref={scrollerRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-5 [&::-webkit-scrollbar]:hidden"
        style={{ WebkitOverflowScrolling: 'touch' }}
        onPointerDown={() => setPaused(true)}
        onPointerUp={() => setPaused(false)}
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured products"
      >
        {products.map((product, i) => (
          <div
            key={product.id}
            data-carousel-item
            className="w-[72%] shrink-0 snap-center sm:w-[46%] md:w-[32%] lg:w-[24%]"
            aria-hidden={i !== index}
          >
            <ProductCard product={product} />
          </div>
        ))}
        {/* Right peek spacer so last card can center with room */}
        <div className="w-4 shrink-0 sm:w-2" aria-hidden />
      </div>

      {products.length > 1 ? (
        <>
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-10 bg-gradient-to-r from-background to-transparent sm:block" />
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-10 bg-gradient-to-l from-background to-transparent sm:block" />

          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              aria-label="Previous products"
              className="border border-border p-2 text-text transition-colors hover:border-text hover:bg-text hover:text-white"
              onClick={goPrev}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex gap-1.5" role="tablist" aria-label="Product slides">
              {products.map((product, i) => (
                <button
                  key={product.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Go to product ${i + 1}`}
                  className={cn(
                    'h-1 w-5 transition-colors sm:w-6',
                    i === index ? 'bg-text' : 'bg-text/25 hover:bg-text/50',
                  )}
                  onClick={() => scrollToIndex(i)}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next products"
              className="border border-border p-2 text-text transition-colors hover:border-text hover:bg-text hover:text-white"
              onClick={goNext}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </>
      ) : null}
    </div>
  )
}
