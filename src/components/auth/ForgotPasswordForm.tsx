import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/constants'
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '@/schemas/auth'
import { authService } from '@/services/auth'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from './ErrorMessage'
import { SuccessMessage } from './SuccessMessage'
import { LoadingOverlay } from './LoadingOverlay'
import { AuthFooter } from './AuthFooter'

export function ForgotPasswordForm() {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [submittedEmail, setSubmittedEmail] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setIsLoading(true)
    setError(null)
    setSuccess(null)
    const result = await authService.forgotPassword(values.email)
    setIsLoading(false)
    if (!result.success) {
      setError(result.message)
      return
    }
    setSubmittedEmail(values.email)
    setSuccess(result.message)
    if (result.data?.resetToken) {
      setTimeout(() => {
        navigate(
          `${ROUTES.RESET_PASSWORD}?email=${encodeURIComponent(values.email)}&token=${encodeURIComponent(result.data!.resetToken!)}`,
        )
      }, 800)
    }
  })

  return (
    <div
      className="relative"
    >
      <LoadingOverlay visible={isLoading} label="Sending reset link…" />
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error ? <ErrorMessage>{error}</ErrorMessage> : null}
        {success ? <SuccessMessage>{success}</SuccessMessage> : null}

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
          Send reset link
        </Button>

        {success ? (
          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={() =>
              navigate(
                `${ROUTES.RESET_PASSWORD}?email=${encodeURIComponent(submittedEmail)}`,
              )
            }
          >
            Continue to reset password
          </Button>
        ) : null}
      </form>

      <AuthFooter>
        <Link to={ROUTES.LOGIN} className="font-medium text-primary underline-offset-2 hover:underline">
          Back to login
        </Link>
      </AuthFooter>
    </div>
  )
}
