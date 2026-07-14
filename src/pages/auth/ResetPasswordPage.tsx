import { AuthHeader, ResetPasswordForm } from '@/components/auth'

export function ResetPasswordPage() {
  return (
    <>
      <AuthHeader title="Reset password" description="Choose a strong new password for your account." />
      <ResetPasswordForm />
    </>
  )
}
