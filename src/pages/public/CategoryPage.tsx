import { useParams, Link } from 'react-router-dom'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { ProductListingView } from '@/components/product/ProductListingView'
import { Spinner } from '@/components/ui/Spinner'
import { ROUTES, categoryPath } from '@/constants'
import { useCategories } from '@/features/catalog'

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data, isLoading } = useCategories({ page_size: 100, active_only: true })
  const category = data?.items.find((item) => item.slug === slug)

  if (isLoading) {
    return (
      <PageContainer>
        <div className="flex justify-center py-20">
          <Spinner />
        </div>
      </PageContainer>
    )
  }

  if (!category) {
    return (
      <PageContainer>
        <h1 className="font-display text-3xl font-semibold">Category not found</h1>
        <Link to={ROUTES.CATEGORIES} className="mt-4 inline-block text-primary hover:underline">
          Browse categories
        </Link>
      </PageContainer>
    )
  }

  return (
    <div>
      <div className="relative min-h-[220px] overflow-hidden md:min-h-[280px]">
        <img
          src={
            (category.banner ?? category.image) ||
            'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1600&q=80'
          }
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-secondary/55" />
        <PageContainer className="relative flex min-h-[220px] items-end py-10 md:min-h-[280px]">
          <div className="text-white">
            <p className="text-sm tracking-wide uppercase opacity-80">Category</p>
            <h1 className="mt-2 font-display text-4xl font-semibold">{category.name}</h1>
            {category.description ? (
              <p className="mt-2 max-w-xl text-white/85">{category.description}</p>
            ) : null}
          </div>
        </PageContainer>
      </div>

      <PageContainer>
        <PageHeader
          title={category.name}
          description={`Explore ${category.name.toLowerCase()} products.`}
          breadcrumbs={[
            { label: 'Home', href: ROUTES.HOME },
            { label: 'Categories', href: ROUTES.CATEGORIES },
            { label: category.name, href: categoryPath(category.slug) },
          ]}
          className="!mb-6"
        />
        <ProductListingView lockedCategory={category.slug} />
      </PageContainer>
    </div>
  )
}
