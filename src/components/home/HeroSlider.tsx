import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { HeroSlide } from '@/types'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { imageService } from '@/services/media/imageService'
import { cn } from '@/utils'

interface HeroSliderProps {
  slides: HeroSlide[]
  className?: string
}

export function HeroSlider({ slides, className }: HeroSliderProps) {
  const [index, setIndex] = useState(0)
  const slide = slides[index]

  useEffect(() => {
    if (slides.length <= 1) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [slides.length])

  // Preload adjacent slides so transitions stay smooth
  useEffect(() => {
    if (slides.length <= 1) return
    const next = slides[(index + 1) % slides.length]
    const prev = slides[(index - 1 + slides.length) % slides.length]
    for (const target of [next, prev]) {
      if (!target?.image) continue
      const img = new Image()
      img.src = imageService.resolveUrl(target.image)
    }
  }, [index, slides])

  if (!slide) return null

  const goTo = (next: number) => {
    setIndex((next + slides.length) % slides.length)
  }

  return (
    <section className={cn('relative isolate overflow-hidden', className)} aria-roledescription="carousel">
      <div className="relative min-h-[72vh] md:min-h-[80vh]">
        {slides.map((item, i) => (
          <div
            key={item.id}
            className={cn(
              'absolute inset-0 transition-opacity duration-500 ease-out',
              i === index ? 'opacity-100' : 'pointer-events-none opacity-0',
            )}
            aria-hidden={i !== index}
          >
            <img
              src={imageService.resolveUrl(item.image)}
              alt=""
              className="h-full w-full object-cover"
              fetchPriority={i === 0 ? 'high' : 'low'}
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-secondary/75 via-secondary/45 to-secondary/15" />
          </div>
        ))}

        <Container className="relative flex min-h-[72vh] flex-col justify-end pb-16 md:min-h-[80vh] md:justify-center md:pb-0">
          <div className="max-w-xl">
            <p className="font-display text-sm tracking-[0.2em] text-primary-light uppercase">
              BeautyStore
            </p>
            <h1
              key={`${slide.id}-heading`}
              className="mt-3 font-display text-4xl font-semibold tracking-tight text-white md:text-5xl lg:text-6xl"
            >
              {slide.heading}
            </h1>
            <p className="mt-4 max-w-md text-base text-white/85 md:text-lg">{slide.description}</p>
            <div className="mt-8">
              <Link to={slide.ctaHref} className="inline-block hover-scale">
                <Button type="button" size="lg">
                  {slide.ctaLabel}
                </Button>
              </Link>
            </div>
          </div>
        </Container>

        {slides.length > 1 ? (
          <div className="absolute right-4 bottom-6 left-4 z-10 flex items-center justify-between md:right-8 md:bottom-8 md:left-auto md:gap-3">
            <div className="flex gap-2" role="tablist" aria-label="Hero slides">
              {slides.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Go to slide ${i + 1}`}
                  className={cn(
                    'h-1.5 w-8 transition-colors',
                    i === index ? 'bg-white' : 'bg-white/40 hover:bg-white/70',
                  )}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <div className="hidden gap-2 md:flex">
              <button
                type="button"
                aria-label="Previous slide"
                className="rounded-full border border-white/40 bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
                onClick={() => goTo(index - 1)}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                className="rounded-full border border-white/40 bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
                onClick={() => goTo(index + 1)}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
