import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Testimonial } from '@/types'
import { TestimonialCard } from './TestimonialCard'
import { cn } from '@/utils'

interface TestimonialsCarouselProps {
  testimonials: Testimonial[]
  className?: string
}

export function TestimonialsCarousel({ testimonials, className }: TestimonialsCarouselProps) {
  const [index, setIndex] = useState(0)
  const maxIndex = Math.max(0, testimonials.length - 1)

  useEffect(() => {
    if (testimonials.length <= 1) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current >= maxIndex ? 0 : current + 1))
    }, 5500)
    return () => window.clearInterval(timer)
  }, [maxIndex, testimonials.length])

  if (!testimonials.length) return null

  const visible = testimonials
    .slice(index)
    .concat(testimonials.slice(0, index))
    .slice(0, 3)

  return (
    <div className={cn('relative', className)}>
      <div className="overflow-hidden">
        <div
          key={testimonials[index]?.id ?? index}
          className="grid gap-4 transition-opacity duration-300 md:grid-cols-2 lg:grid-cols-3"
        >
          {visible.map((item) => (
            <TestimonialCard key={item.id} testimonial={item} />
          ))}
        </div>
      </div>
      <div className="mt-6 flex justify-center gap-2">
        <button
          type="button"
          aria-label="Previous testimonials"
          className="rounded-full border border-border p-2 text-text transition-colors hover:border-primary hover:text-primary"
          onClick={() => setIndex((current) => (current <= 0 ? maxIndex : current - 1))}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Next testimonials"
          className="rounded-full border border-border p-2 text-text transition-colors hover:border-primary hover:text-primary"
          onClick={() => setIndex((current) => (current >= maxIndex ? 0 : current + 1))}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
