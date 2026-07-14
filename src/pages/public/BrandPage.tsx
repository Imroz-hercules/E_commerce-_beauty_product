import { useParams, Link } from 'react-router-dom'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { ProductListingView } from '@/components/product/ProductListingView'
import { Spinner } from '@/components/ui/Spinner'
import { ROUTES, brandPath } from '@/constants'
import { useBrands } from '@/features/catalog'

export function BrandPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data, isLoading } = useBrands({ page_size: 100, active_only: true })
  const brand = data?.items.find((item) => item.slug === slug)

  if (isLoading) {
    return (
      <PageContainer>
        <div className="flex justify-center py-20">
          <Spinner />
        </div>
      </PageContainer>
    )
  }

  if (!brand) {
    return (
      <PageContainer>
        <h1 className="font-display text-3xl font-semibold">Brand not found</h1>
        <Link to={ROUTES.PRODUCTS} className="mt-4 inline-block text-primary hover:underline">
          Back to shop
        </Link>
      </PageContainer>
    )
  }

  return (
    <div>
      <div className="relative min-h-[220px] overflow-hidden md:min-h-[280px]">
        <img
          src={
            (brand.banner ?? brand.logo) ||
            'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1600&q=80'
          }
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-secondary/60" />
        <PageContainer className="relative flex min-h-[220px] items-end py-10 md:min-h-[280px]">
          <div className="flex items-end gap-4 text-white">
            {brand.logo ? (
              <img
                src={brand.logo}
                alt={`${brand.name} logo`}
                className="h-16 w-16 border border-white/30 bg-white object-contain p-2"
              />
            ) : null}
            <div>
              <p className="text-sm tracking-wide uppercase opacity-80">Brand</p>
              <h1 className="mt-1 font-display text-4xl font-semibold">{brand.name}</h1>
              {brand.description ? (
                <p className="mt-2 max-w-xl text-white/85">{brand.description}</p>
              ) : null}
            </div>
          </div>
        </PageContainer>
      </div>

      <PageContainer>
        <PageHeader
          title={brand.name}
          description={brand.description}
          breadcrumbs={[
            { label: 'Home', href: ROUTES.HOME },
            { label: 'Products', href: ROUTES.PRODUCTS },
            { label: brand.name, href: brandPath(brand.slug) },
          ]}
          className="!mb-6"
        />
        <ProductListingView lockedBrand={brand.slug} />
      </PageContainer>
    </div>
  )
}
