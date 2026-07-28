import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { HeroSlide } from '@/types'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { LazyImage } from '@/components/common/LazyImage'
import { imageService } from '@/services/media/imageService'
import { cn } from '@/utils'

interface HeroSliderProps {
  slides: HeroSlide[]
  className?: string
}

export function HeroSlider({ slides, className }: HeroSliderProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const slide = slides[index]
  const nextSlide = slides.length > 1 ? slides[(index + 1) % slides.length] : null

  useEffect(() => {
    if (slides.length <= 1 || paused) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length)
    }, 7000)
    return () => window.clearInterval(timer)
  }, [slides.length, paused])

  useEffect(() => {
    if (!nextSlide?.image) return
    const img = new Image()
    img.decoding = 'async'
    img.src = imageService.resolveUrl(nextSlide.image)
  }, [nextSlide?.image])

  if (!slide) return null

  return (
    <section
      className={cn('relative isolate overflow-hidden', className)}
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative min-h-[56vh] sm:min-h-[70vh] md:min-h-[82vh]">
        <div className="absolute inset-0">
          <LazyImage
            key={slide.id}
            eager
            src={imageService.resolveUrl(slide.image)}
            alt=""
            className="h-full w-full object-cover object-center"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/35 via-white/15 to-white/40" />
        </div>

        <Container className="relative flex min-h-[56vh] items-center justify-center px-4 py-12 text-center sm:min-h-[70vh] sm:px-6 sm:py-16 md:min-h-[82vh] md:py-20">
          <div key={slide.id} className="mx-auto w-full max-w-2xl">
            <h1 className="hero-enter font-display text-[2rem] leading-[1.12] font-medium tracking-[-0.03em] text-text sm:text-5xl md:text-6xl lg:text-[4.25rem]">
              {slide.heading}
            </h1>
            {slide.description ? (
              <p className="hero-enter hero-enter-delay-1 mx-auto mt-3 max-w-md text-sm leading-relaxed text-text/75 sm:mt-5 sm:text-base">
                {slide.description}
              </p>
            ) : null}
            <div className="hero-enter hero-enter-delay-2 mt-7 sm:mt-10">
              <Link to={slide.ctaHref} className="inline-block">
                <Button type="button" size="lg" className="min-w-[11rem] sm:min-w-[14rem]">
                  {slide.ctaLabel}
                </Button>
              </Link>
            </div>
          </div>
        </Container>

        {slides.length > 1 ? (
          <div
            className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-2 sm:bottom-8"
            role="tablist"
            aria-label="Hero slides"
          >
            {slides.map((item, i) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Go to slide ${i + 1}`}
                className={cn(
                  'h-1 w-6 transition-colors sm:w-8',
                  i === index ? 'bg-text' : 'bg-text/25 hover:bg-text/50',
                )}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}
