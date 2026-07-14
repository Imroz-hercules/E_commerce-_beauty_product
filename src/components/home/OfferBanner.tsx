import { Link } from 'react-router-dom'
import type { OfferBannerData } from '@/types'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { ScrollReveal } from '@/components/common/ScrollReveal'
import { cn } from '@/utils'

interface OfferBannerProps {
  offer: OfferBannerData
  className?: string
}

export function OfferBanner({ offer, className }: OfferBannerProps) {
  return (
    <section className={cn('relative overflow-hidden', className)}>
      <div className="relative min-h-[420px] md:min-h-[480px]">
        <img
          src={offer.image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-secondary/65" />
        <Container className="relative flex min-h-[420px] items-center py-16 md:min-h-[480px]">
          <ScrollReveal className="max-w-lg text-white">
            <p className="text-sm tracking-[0.18em] text-primary-light uppercase">{offer.eyebrow}</p>
            <h2 className="mt-3 font-display text-4xl font-semibold md:text-5xl">{offer.title}</h2>
            <p className="mt-2 font-display text-2xl text-primary-light md:text-3xl">{offer.subtitle}</p>
            <p className="mt-4 text-white/85">{offer.description}</p>
            <Link to={offer.ctaHref} className="mt-8 inline-block hover-scale">
              <Button type="button" size="lg">
                {offer.ctaLabel}
              </Button>
            </Link>
          </ScrollReveal>
        </Container>
      </div>
    </section>
  )
}
