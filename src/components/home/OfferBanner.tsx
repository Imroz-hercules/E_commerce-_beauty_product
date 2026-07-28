import { Link } from 'react-router-dom'
import type { OfferBannerData } from '@/types'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { LazyImage, ScrollReveal } from '@/components/common'
import { cn } from '@/utils'

interface OfferBannerProps {
  offer: OfferBannerData
  className?: string
}

export function OfferBanner({ offer, className }: OfferBannerProps) {
  return (
    <section className={cn('relative overflow-hidden', className)}>
      <div className="relative min-h-[320px] sm:min-h-[400px] md:min-h-[520px]">
        <LazyImage
          src={offer.image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#111]/55 via-[#111]/25 to-transparent" />
        <Container className="relative flex min-h-[320px] items-center py-12 sm:min-h-[400px] sm:py-16 md:min-h-[520px] md:py-20">
          <ScrollReveal className="max-w-lg text-white">
            <p className="text-[11px] font-medium tracking-[0.2em] text-white/75 uppercase">
              {offer.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-[1.75rem] font-medium tracking-[-0.03em] sm:mt-4 sm:text-4xl md:text-5xl">
              {offer.title}
            </h2>
            <p className="mt-2 font-display text-lg font-medium text-white/90 sm:mt-3 sm:text-2xl md:text-3xl">
              {offer.subtitle}
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75 sm:mt-5 sm:text-base">
              {offer.description}
            </p>
            <Link to={offer.ctaHref} className="mt-7 inline-block sm:mt-9">
              <Button type="button" size="lg" className="bg-white text-text hover:bg-gray-100">
                {offer.ctaLabel}
              </Button>
            </Link>
          </ScrollReveal>
        </Container>
      </div>
    </section>
  )
}
