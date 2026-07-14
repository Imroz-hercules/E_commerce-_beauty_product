import { useSearchParams } from 'react-router-dom'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { ProductListingView } from '@/components/product/ProductListingView'
import { ROUTES } from '@/constants'

export function SearchPage() {
  const [params] = useSearchParams()
  const query = params.get('q') ?? ''

  return (
    <div>
      <PageContainer>
        <PageHeader
          title="Search"
          description={query ? `Results for “${query}”` : 'Search the BeautyStore catalog.'}
          breadcrumbs={[
            { label: 'Home', href: ROUTES.HOME },
            { label: 'Search' },
          ]}
        />
        <ProductListingView initialQuery={query} />
      </PageContainer>
    </div>
  )
}
