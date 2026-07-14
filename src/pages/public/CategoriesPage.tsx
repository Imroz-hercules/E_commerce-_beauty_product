import { Link } from 'react-router-dom'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { Spinner } from '@/components/ui/Spinner'
import { categoryPath, ROUTES } from '@/constants'
import { useCategories } from '@/features/catalog'

export function CategoriesPage() {
  const { data, isLoading, isError } = useCategories({ page_size: 100, active_only: true })
  const categories = data?.items ?? []

  return (
    <div>
      <PageContainer>
        <PageHeader
          title="Categories"
          description="Explore beauty rituals by category."
          breadcrumbs={[
            { label: 'Home', href: ROUTES.HOME },
            { label: 'Categories' },
          ]}
        />
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : isError ? (
          <p className="text-danger">Failed to load categories.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={categoryPath(category.slug)}
                className="group relative aspect-[4/5] overflow-hidden"
              >
                <img
                  src={category.image || 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80'}
                  alt={category.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-4 font-display text-lg font-semibold text-white">
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </PageContainer>
    </div>
  )
}
