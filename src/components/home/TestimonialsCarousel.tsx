import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Testimonial } from '@/types'
import { TestimonialCard } from './TestimonialCard'
import { cn } from '@/utils'

interface TestimonialsCarouselProps {
  testimonials: Testimonial[]
  className?: string
}

export function TestimonialsCarousel({ testimonials, className }: TestimonialsCarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [inView, setInView] = useState(false)
  const maxIndex = Math.max(0, testimonials.length - 1)

  useEffect(() => {
    const node = rootRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { rootMargin: '100px', threshold: 0.05 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!inView || testimonials.length <= 1) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current >= maxIndex ? 0 : current + 1))
    }, 5500)
    return () => window.clearInterval(timer)
  }, [inView, maxIndex, testimonials.length])

  if (!testimonials.length) return null

  const visible = testimonials
    .slice(index)
    .concat(testimonials.slice(0, index))
    .slice(0, 3)

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <div className="overflow-hidden">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((item, i) => (
            <div
              key={item.id}
              className={cn(
                i >= 1 && 'hidden md:block',
                i >= 2 && 'md:hidden lg:block',
              )}
            >
              <TestimonialCard testimonial={item} />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 flex justify-center gap-2">
        <button
          type="button"
          aria-label="Previous testimonials"
          className="border border-border p-2 text-text transition-colors hover:border-primary hover:text-primary"
          onClick={() => setIndex((current) => (current <= 0 ? maxIndex : current - 1))}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Next testimonials"
          className="border border-border p-2 text-text transition-colors hover:border-primary hover:text-primary"
          onClick={() => setIndex((current) => (current >= maxIndex ? 0 : current + 1))}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
