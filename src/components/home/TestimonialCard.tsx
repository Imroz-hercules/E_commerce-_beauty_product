import { Star } from 'lucide-react'
import type { Testimonial } from '@/types'
import { cn } from '@/utils'

interface TestimonialCardProps {
  testimonial: Testimonial
  className?: string
}

export function TestimonialCard({ testimonial, className }: TestimonialCardProps) {
  return (
    <article className={cn('flex h-full flex-col bg-surface p-6 shadow-sm', className)}>
      <div className="flex items-center gap-3">
        <img
          src={testimonial.photo}
          alt={testimonial.name}
          className="h-12 w-12 rounded-full object-cover"
          loading="lazy"
        />
        <div>
          <h3 className="font-display text-base font-semibold text-text">{testimonial.name}</h3>
          <div className="mt-1 flex gap-0.5 text-warning" aria-label={`${testimonial.rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${i < testimonial.rating ? 'fill-current' : 'opacity-30'}`}
              />
            ))}
          </div>
        </div>
      </div>
      <p className="mt-4 flex-1 text-sm leading-relaxed text-text-muted">“{testimonial.review}”</p>
    </article>
  )
}
