import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { ProductListingView } from '@/components/product/ProductListingView'
import { ROUTES } from '@/constants'

export function ProductsPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Shop"
        description="Browse curated beauty essentials with filters that help you find your ritual."
        breadcrumbs={[
          { label: 'Home', href: ROUTES.HOME },
          { label: 'Products' },
        ]}
      />
      <ProductListingView />
    </PageContainer>
  )
}
