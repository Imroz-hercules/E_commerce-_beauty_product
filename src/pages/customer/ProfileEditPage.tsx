import { PlaceholderPage } from '@/components/common/PlaceholderPage'
import { ROUTES } from '@/constants'

export function ProfileEditPage() {
  return (
    <PlaceholderPage
      title="Edit Profile"
      showBack
      breadcrumbs={[
        { label: 'Home', href: ROUTES.HOME },
        { label: 'Profile', href: ROUTES.PROFILE },
        { label: 'Edit' },
      ]}
    />
  )
}
