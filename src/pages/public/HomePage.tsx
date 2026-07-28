import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Truck,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Headphones,
} from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { LazyMount, ScrollReveal, SectionLoader } from '@/components/common'
import { ProductGrid, ProductCarousel } from '@/components/product'
import {
  HeroSlider,
  CategoryGrid,
  OfferBanner,
  BrandGrid,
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
  HOME_TESTIMONIALS,
  HOME_INSTAGRAM,
} from '@/constants'
import {
  useCategories,
  useBrands,
  useHomeFeatured,
  useHomeBestsellers,
  useHomeTrending,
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
    description: 'Orders packed carefully and delivered on time.',
  },
  {
    icon: Sparkles,
    title: 'Quality Products',
    description: 'Trusted skincare and makeup brands.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payment',
    description: 'Safe checkout with protected payments.',
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    description: 'Simple returns within our return window.',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Help whenever you need it.',
  },
]

const sectionPad = 'py-12 sm:py-16 md:py-24 lg:py-28'
const productGridClass =
  'grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-4 md:gap-x-6 md:gap-y-12'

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
  return banners.slice(0, 3).map((b) => ({
    id: b.id,
    heading: b.title,
    description: b.subtitle || '',
    ctaLabel: 'Shop now',
    ctaHref: b.href || ROUTES.PRODUCTS,
    image: imageService.resolveUrl(b.image_url) || HOME_HEROES[0]!.image,
  }))
}

function BestsellersSection() {
  const bestsellersQuery = useHomeBestsellers(4)
  const products = (bestsellersQuery.data ?? []).slice(0, 4)

  return (
    <section className={cnSection('content-auto bg-surface')} aria-labelledby="bestsellers-heading">
      <Container>
        <ScrollReveal>
          <SectionHeading id="bestsellers-heading" title="Best sellers" />
          {bestsellersQuery.isLoading && !products.length ? (
            <SectionLoader />
          ) : (
            <ProductGrid products={products} className={productGridClass} />
          )}
          <div className="mt-8 text-center sm:mt-12">
            <Link
              to={ROUTES.PRODUCTS}
              className="text-xs font-medium tracking-[0.16em] text-text uppercase underline underline-offset-[6px] transition-opacity hover:opacity-60"
            >
              View all products
            </Link>
          </div>
        </ScrollReveal>
      </Container>
    </section>
  )
}

function cnSection(...parts: string[]) {
  return [sectionPad, ...parts].filter(Boolean).join(' ')
}

function TrendingSection() {
  const trendingQuery = useHomeTrending(4)
  const products = (trendingQuery.data ?? []).slice(0, 4)

  return (
    <section className={cnSection('content-auto')} aria-labelledby="trending-heading">
      <Container>
        <ScrollReveal>
          <SectionHeading id="trending-heading" title="Trending now" />
          {trendingQuery.isLoading && !products.length ? (
            <SectionLoader />
          ) : (
            <ProductGrid products={products} className={productGridClass} />
          )}
        </ScrollReveal>
      </Container>
    </section>
  )
}

function BrandsSection() {
  const brandsQuery = useBrands({ page_size: 12, active_only: true })
  const brands = brandsQuery.data?.items ?? []

  return (
    <section
      className={cnSection('content-auto border-y border-border/60 bg-surface')}
      aria-labelledby="brands-heading"
    >
      <Container>
        <ScrollReveal>
          <SectionHeading id="brands-heading" title="Brands" />
          {brandsQuery.isLoading && !brands.length ? <SectionLoader /> : <BrandGrid brands={brands} />}
        </ScrollReveal>
      </Container>
    </section>
  )
}

function StaticBelowFold() {
  return (
    <>
      <section
        className={cnSection('content-auto bg-primary-light/50')}
        aria-labelledby="why-heading"
      >
        <Container>
          <ScrollReveal>
            <SectionHeading
              id="why-heading"
              title="Why shop with us"
              description="Good products, safe payment, and easy returns."
            />
            <div className="grid grid-cols-1 gap-8 min-[480px]:grid-cols-2 min-[480px]:gap-10 md:grid-cols-3 lg:grid-cols-5 lg:gap-8">
              {features.map((feature) => (
                <FeatureCard key={feature.title} {...feature} />
              ))}
            </div>
          </ScrollReveal>
        </Container>
      </section>

      <section className={cnSection('content-auto')} aria-labelledby="reviews-heading">
        <Container>
          <ScrollReveal>
            <SectionHeading id="reviews-heading" title="Customer reviews" />
            <TestimonialsCarousel testimonials={HOME_TESTIMONIALS} />
          </ScrollReveal>
        </Container>
      </section>

      <section
        className={cnSection('content-auto border-y border-border/60 bg-surface')}
        aria-labelledby="newsletter-heading"
      >
        <Container>
          <ScrollReveal>
            <div id="newsletter-heading">
              <Newsletter />
            </div>
          </ScrollReveal>
        </Container>
      </section>

      <section className={cnSection('content-auto')} aria-labelledby="instagram-heading">
        <Container>
          <ScrollReveal>
            <div className="mb-8 flex flex-col items-center gap-4 text-center sm:mb-12 sm:gap-5">
              <div>
                <h2
                  id="instagram-heading"
                  className="font-display text-[1.75rem] font-medium tracking-[-0.03em] text-text sm:text-3xl md:text-4xl"
                >
                  On Instagram
                </h2>
                <p className="mt-2 text-sm text-text-muted sm:mt-3">Follow the ritual @beautystore</p>
              </div>
              <a href="https://instagram.com" target="_blank" rel="noreferrer">
                <Button type="button" variant="outline">
                  Follow us
                </Button>
              </a>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-6">
              {HOME_INSTAGRAM.map((item) => (
                <InstagramCard key={item.id} item={item} />
              ))}
            </div>
          </ScrollReveal>
        </Container>
      </section>
    </>
  )
}

export function HomePage() {
  const categoriesQuery = useCategories({ page_size: 8, active_only: true })
  const featuredQuery = useHomeFeatured(8)
  const bannersQuery = useHomeBanners()

  const needShopFallback =
    featuredQuery.isSuccess && !(featuredQuery.data && featuredQuery.data.length)
  const shopQuery = useShopProducts(
    { page_size: 8, sort: 'newest', direction: 'desc' },
    { enabled: needShopFallback },
  )

  const categories = categoriesQuery.data?.items ?? []
  const featured = useMemo(() => {
    const curated = featuredQuery.data ?? []
    if (curated.length) return curated.slice(0, 8)
    return (shopQuery.data?.items ?? []).slice(0, 8)
  }, [featuredQuery.data, shopQuery.data?.items])
  const heroes = useMemo(() => bannersToHeroes(bannersQuery.data ?? []), [bannersQuery.data])

  const loading = featuredQuery.isLoading && (needShopFallback ? shopQuery.isLoading : false)

  return (
    <div className="w-full max-w-[100vw] overflow-x-hidden">
      <HeroSlider slides={heroes} />

      <section className={cnSection('bg-background')} aria-labelledby="signatures-heading">
        <Container>
          <ScrollReveal>
            <SectionHeading id="signatures-heading" title="Featured products" />
            {loading && !featured.length ? (
              <div className="flex justify-center py-10 sm:py-12">
                <Spinner />
              </div>
            ) : (
              <ProductCarousel products={featured} autoPlayMs={3500} />
            )}
            <div className="mt-8 text-center sm:mt-12 md:mt-14">
              <Link
                to={ROUTES.PRODUCTS}
                className="text-xs font-medium tracking-[0.16em] text-text uppercase underline underline-offset-[6px] transition-opacity hover:opacity-60"
              >
                View all products
              </Link>
            </div>
          </ScrollReveal>
        </Container>
      </section>

      <section
        className={cnSection('border-t border-border/60')}
        aria-labelledby="categories-heading"
      >
        <Container>
          <ScrollReveal>
            <SectionHeading
              id="categories-heading"
              title="Collections"
              description="Browse by category — skincare, hair, makeup, and more."
            />
            <CategoryGrid categories={categories} />
            <div className="mt-8 text-center sm:mt-10 md:mt-12">
              <Link
                to={ROUTES.CATEGORIES}
                className="text-xs font-medium tracking-[0.16em] text-text uppercase underline underline-offset-[6px] transition-opacity hover:opacity-60"
              >
                View all categories
              </Link>
            </div>
          </ScrollReveal>
        </Container>
      </section>

      <LazyMount minHeight={360} fallback={<div className="min-h-[280px]" aria-hidden />}>
        <BestsellersSection />
      </LazyMount>

      <LazyMount minHeight={320} fallback={<div className="min-h-[260px]" aria-hidden />}>
        <div className="content-auto">
          <OfferBanner offer={HOME_OFFER} />
        </div>
      </LazyMount>

      <LazyMount minHeight={360} fallback={<div className="min-h-[280px]" aria-hidden />}>
        <TrendingSection />
      </LazyMount>

      <LazyMount minHeight={300} fallback={<div className="min-h-[240px]" aria-hidden />}>
        <BrandsSection />
      </LazyMount>

      <LazyMount minHeight={900} fallback={<div className="min-h-[640px]" aria-hidden />}>
        <StaticBelowFold />
      </LazyMount>
    </div>
  )
}
