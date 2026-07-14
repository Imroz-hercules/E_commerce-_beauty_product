import { useMemo } from 'react'
import {
  Truck,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Headphones,
} from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { ScrollReveal } from '@/components/common/ScrollReveal'
import { ProductGrid } from '@/components/product'
import {
  HeroSlider,
  CategoryGrid,
  OfferBanner,
  BrandGrid,
  CollectionCard,
  FeatureCard,
  TestimonialsCarousel,
  Newsletter,
  InstagramCard,
  SectionHeading,
} from '@/components/home'
import {
  ROUTES,
  HOME_HEROES,
  HOME_OFFER,
  HOME_COLLECTIONS,
  HOME_TESTIMONIALS,
  HOME_INSTAGRAM,
} from '@/constants'
import {
  useCategories,
  useBrands,
  useHomeFeatured,
  useHomeBestsellers,
  useHomeTrending,
  useHomeNewArrivals,
  useHomeBanners,
  useShopProducts,
} from '@/features/catalog'
import type { HeroSlide } from '@/types'
import { Spinner } from '@/components/ui/Spinner'
import { imageService } from '@/services/media/imageService'

const features = [
  {
    icon: Truck,
    title: 'Fast Delivery',
    description: 'Thoughtfully packed orders arriving when you need them.',
  },
  {
    icon: Sparkles,
    title: 'Premium Quality',
    description: 'Curated formulas and finishes you can trust on skin.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payment',
    description: 'Protected checkout with encrypted payment options.',
  },
  {
    icon: RotateCcw,
    title: 'Easy Return',
    description: 'Hassle-free returns within our stated window.',
  },
  {
    icon: Headphones,
    title: '24x7 Support',
    description: 'Beauty specialists ready to guide your routine.',
  },
]

function bannersToHeroes(
  banners: Array<{
    id: string
    title: string
    subtitle?: string | null
    image_url?: string | null
    href?: string | null
  }>,
): HeroSlide[] {
  if (!banners.length) return HOME_HEROES
  return banners.slice(0, 5).map((b) => ({
    id: b.id,
    heading: b.title,
    description: b.subtitle || '',
    ctaLabel: 'Shop now',
    ctaHref: b.href || ROUTES.PRODUCTS,
    image: imageService.resolveUrl(b.image_url) || HOME_HEROES[0]!.image,
  }))
}

export function HomePage() {
  const categoriesQuery = useCategories({ page_size: 8, active_only: true })
  const brandsQuery = useBrands({ page_size: 12, active_only: true })
  const featuredQuery = useHomeFeatured(4)
  const newArrivalsQuery = useHomeNewArrivals(4)
  const shopQuery = useShopProducts({ page_size: 8, sort: 'newest', direction: 'desc' })
  const bestsellersQuery = useHomeBestsellers(4)
  const trendingQuery = useHomeTrending(4)
  const bannersQuery = useHomeBanners()

  const categories = categoriesQuery.data?.items ?? []
  const brands = brandsQuery.data?.items ?? []
  const featured = useMemo(() => {
    const curated = featuredQuery.data ?? []
    if (curated.length) return curated
    const arrivals = newArrivalsQuery.data ?? []
    if (arrivals.length) return arrivals
    return shopQuery.data?.items ?? []
  }, [featuredQuery.data, newArrivalsQuery.data, shopQuery.data?.items])
  const bestSellers = useMemo(() => {
    const curated = bestsellersQuery.data ?? []
    if (curated.length) return curated
    return (shopQuery.data?.items ?? []).slice(0, 4)
  }, [bestsellersQuery.data, shopQuery.data?.items])
  const trending = useMemo(() => {
    const curated = trendingQuery.data ?? []
    if (curated.length) return curated
    return (shopQuery.data?.items ?? []).slice(0, 4)
  }, [trendingQuery.data, shopQuery.data?.items])
  const heroes = bannersToHeroes(bannersQuery.data ?? [])

  const loading =
    categoriesQuery.isLoading ||
    (featuredQuery.isLoading && newArrivalsQuery.isLoading && shopQuery.isLoading) ||
    bestsellersQuery.isLoading

  return (
    <div className="overflow-x-hidden">
      <HeroSlider slides={heroes} />

      <section className="py-16 md:py-20" aria-labelledby="categories-heading">
        <Container>
          <ScrollReveal>
            <SectionHeading
              id="categories-heading"
              title="Shop by category"
              description="Find your ritual — from skin and hair to color and scent."
              href={ROUTES.CATEGORIES}
            />
          </ScrollReveal>
          <ScrollReveal delay={0.08}>
            {loading && !categories.length ? (
              <div className="flex justify-center py-12">
                <Spinner />
              </div>
            ) : (
              <CategoryGrid categories={categories} />
            )}
          </ScrollReveal>
        </Container>
      </section>

      <section className="bg-surface py-16 md:py-20" aria-labelledby="featured-heading">
        <Container>
          <ScrollReveal>
            <SectionHeading
              id="featured-heading"
              title="Featured products"
              description="Editor picks for luminous skin and considered color."
              href={ROUTES.PRODUCTS}
            />
          </ScrollReveal>
          <ScrollReveal delay={0.08}>
            <ProductGrid products={featured} />
          </ScrollReveal>
        </Container>
      </section>

      <section className="py-16 md:py-20" aria-labelledby="bestsellers-heading">
        <Container>
          <ScrollReveal>
            <SectionHeading
              id="bestsellers-heading"
              title="Best sellers"
              description="Most-loved essentials from our community."
              href={ROUTES.PRODUCTS}
            />
          </ScrollReveal>
          <ScrollReveal delay={0.08}>
            <ProductGrid products={bestSellers} columns="horizontal" />
          </ScrollReveal>
        </Container>
      </section>

      <OfferBanner offer={HOME_OFFER} />

      <section className="py-16 md:py-20" aria-labelledby="trending-heading">
        <Container>
          <ScrollReveal>
            <SectionHeading
              id="trending-heading"
              title="Trending now"
              description="What everyone is adding to their cart this week."
              href={ROUTES.PRODUCTS}
            />
          </ScrollReveal>
          <ScrollReveal delay={0.08}>
            <ProductGrid products={trending} />
          </ScrollReveal>
        </Container>
      </section>

      <section className="border-y border-border bg-surface py-16 md:py-20" aria-labelledby="brands-heading">
        <Container>
          <ScrollReveal>
            <SectionHeading
              id="brands-heading"
              title="Brand showcase"
              description="Houses we trust for texture, pigment, and scent."
            />
          </ScrollReveal>
          <ScrollReveal delay={0.08}>
            <BrandGrid brands={brands} />
          </ScrollReveal>
        </Container>
      </section>

      <section className="py-16 md:py-20" aria-labelledby="collections-heading">
        <Container>
          <ScrollReveal>
            <SectionHeading
              id="collections-heading"
              title="Beauty collections"
              description="Curated stories for glow, color, and fragrance."
            />
          </ScrollReveal>
          <div className="grid gap-4 md:grid-cols-3 md:gap-6">
            {HOME_COLLECTIONS.map((collection, index) => (
              <ScrollReveal key={collection.id} delay={index * 0.08}>
                <CollectionCard collection={collection} />
              </ScrollReveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-primary-light/40 py-16 md:py-20" aria-labelledby="why-heading">
        <Container>
          <ScrollReveal>
            <SectionHeading
              id="why-heading"
              title="Why choose us"
              description="A quieter kind of luxury — considered from browse to unboxing."
            />
          </ScrollReveal>
          <div className="grid grid-cols-1 gap-8 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {features.map((feature, index) => (
              <ScrollReveal key={feature.title} delay={index * 0.06}>
                <FeatureCard {...feature} />
              </ScrollReveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 md:py-20" aria-labelledby="reviews-heading">
        <Container>
          <ScrollReveal>
            <SectionHeading
              id="reviews-heading"
              title="Customer reviews"
              description="Real notes from people who made BeautyStore part of their ritual."
            />
          </ScrollReveal>
          <ScrollReveal delay={0.08}>
            <TestimonialsCarousel testimonials={HOME_TESTIMONIALS} />
          </ScrollReveal>
        </Container>
      </section>

      <section className="border-y border-border bg-surface py-16 md:py-20" aria-labelledby="newsletter-heading">
        <Container>
          <ScrollReveal>
            <div id="newsletter-heading">
              <Newsletter />
            </div>
          </ScrollReveal>
        </Container>
      </section>

      <section className="py-16 md:py-20" aria-labelledby="instagram-heading">
        <Container>
          <ScrollReveal>
            <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2
                  id="instagram-heading"
                  className="font-display text-3xl font-semibold text-text md:text-4xl"
                >
                  Instagram gallery
                </h2>
                <p className="mt-2 text-text-muted">Follow the ritual @beautystore</p>
              </div>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover-scale">
                <Button type="button" variant="outline">
                  Follow us
                </Button>
              </a>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6 lg:gap-3">
            {HOME_INSTAGRAM.map((item) => (
              <InstagramCard key={item.id} item={item} />
            ))}
          </div>
        </Container>
      </section>
    </div>
  )
}
