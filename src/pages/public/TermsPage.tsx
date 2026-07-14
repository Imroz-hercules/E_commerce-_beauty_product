import { PlaceholderPage } from '@/components/common/PlaceholderPage'
import { ROUTES } from '@/constants'

export function TermsPage() {
  return (
    <PlaceholderPage
      title="Terms & Conditions"
      breadcrumbs={[
        { label: 'Home', href: ROUTES.HOME },
        { label: 'Terms & Conditions' },
      ]}
    />
  )
}
