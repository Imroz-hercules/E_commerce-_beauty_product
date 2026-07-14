import { PlaceholderPage } from '@/components/common/PlaceholderPage'
import { ROUTES } from '@/constants'

export function PrivacyPolicyPage() {
  return (
    <PlaceholderPage
      title="Privacy Policy"
      breadcrumbs={[
        { label: 'Home', href: ROUTES.HOME },
        { label: 'Privacy Policy' },
      ]}
    />
  )
}
