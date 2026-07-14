import { AuthHeader, ForgotPasswordForm } from '@/components/auth'

export function ForgotPasswordPage() {
  return (
    <>
      <AuthHeader
        title="Forgot password"
        description="Enter your email and we will send a reset link (mock OTP: 123456)."
      />
      <ForgotPasswordForm />
    </>
  )
}
