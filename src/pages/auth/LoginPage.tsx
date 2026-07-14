import { useLocation } from 'react-router-dom'
import { AuthHeader, LoginForm } from '@/components/auth'

export function LoginPage() {
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from

  return (
    <>
      <AuthHeader title="Welcome back" description="Sign in to continue shopping BeautyStore." />
      <LoginForm redirectTo={from} />
    </>
  )
}
