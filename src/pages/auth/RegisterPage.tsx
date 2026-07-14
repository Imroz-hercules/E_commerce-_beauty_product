import { AuthHeader, RegisterForm } from '@/components/auth'

export function RegisterPage() {
  return (
    <>
      <AuthHeader
        title="Create account"
        description="Join BeautyStore for wishlist sync, faster checkout, and member rituals."
      />
      <RegisterForm />
    </>
  )
}
