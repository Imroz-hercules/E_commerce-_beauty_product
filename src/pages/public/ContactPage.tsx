import { PlaceholderPage } from '@/components/common/PlaceholderPage'
import { ROUTES, STORE_CONTACT } from '@/constants'

export function ContactPage() {
  return (
    <PlaceholderPage
      title="Contact"
      breadcrumbs={[
        { label: 'Home', href: ROUTES.HOME },
        { label: 'Contact' },
      ]}
    >
      <div className="space-y-2 text-sm">
        <p>Email: {STORE_CONTACT.email}</p>
        <p>Phone: {STORE_CONTACT.phone}</p>
        <p>Address: {STORE_CONTACT.address}</p>
      </div>
    </PlaceholderPage>
  )
}
