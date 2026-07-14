import { PlaceholderPage } from '@/components/common/PlaceholderPage'
import { ROUTES, STORE_CONTACT } from '@/constants'

export function AboutPage() {
  return (
    <PlaceholderPage
      title={STORE_CONTACT.aboutTitle}
      description={STORE_CONTACT.aboutDescription}
      breadcrumbs={[
        { label: 'Home', href: ROUTES.HOME },
        { label: 'About' },
      ]}
    />
  )
}
