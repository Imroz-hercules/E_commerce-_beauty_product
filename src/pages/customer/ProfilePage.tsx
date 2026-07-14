import { Link } from 'react-router-dom'
import { PlaceholderPage } from '@/components/common/PlaceholderPage'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants'

export function ProfilePage() {
  return (
    <PlaceholderPage
      title="Profile"
      breadcrumbs={[
        { label: 'Home', href: ROUTES.HOME },
        { label: 'Profile' },
      ]}
      actions={
        <Link to={ROUTES.PROFILE_EDIT}>
          <Button type="button" variant="outline" size="sm">
            Edit profile
          </Button>
        </Link>
      }
    />
  )
}
