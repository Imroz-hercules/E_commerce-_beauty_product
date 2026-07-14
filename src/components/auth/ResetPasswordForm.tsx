import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ROUTES } from '@/constants'
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/schemas/auth'
import { authService, getPendingEmail, getResetToken } from '@/services/auth'
import { Button } from '@/components/ui/Button'
import { PasswordInput } from './PasswordInput'
import { PasswordStrength } from './PasswordStrength'
import { ErrorMessage } from './ErrorMessage'
import { SuccessMessage } from './SuccessMessage'
import { LoadingOverlay } from './LoadingOverlay'
import { AuthFooter } from './AuthFooter'

export function ResetPasswordForm() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const email = params.get('email') ?? getPendingEmail() ?? ''
  const tokenFromQuery = params.get('token') ?? getResetToken() ?? undefined
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
    mode: 'onChange',
  })

  const password = useWatch({ control, name: 'password' }) ?? ''

  const onSubmit = handleSubmit(async (values) => {
    if (!email) {
      setError('Missing email. Restart the reset flow from forgot password.')
      return
    }
    setIsLoading(true)
    setError(null)
    const result = await authService.resetPassword(email, values.password, tokenFromQuery)
    setIsLoading(false)
    if (!result.success) {
      setError(result.message)
      return
    }
    setSuccess(result.message)
    setTimeout(() => navigate(ROUTES.LOGIN), 1600)
  })

  if (success) {
    return (
      <div>
        <SuccessMessage>{`${success} Redirecting to login…`}</SuccessMessage>
        <AuthFooter>
          <Link to={ROUTES.LOGIN} className="font-medium text-primary underline-offset-2 hover:underline">
            Go to login
          </Link>
        </AuthFooter>
      </div>
    )
  }

  return (
    <div
      className="relative"
    >
      <LoadingOverlay visible={isLoading} label="Updating password…" />
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error ? <ErrorMessage>{error}</ErrorMessage> : null}

        <PasswordInput
          label="New password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordStrength password={password} />

        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
          Reset password
        </Button>
      </form>

      <AuthFooter>
        <Link to={ROUTES.LOGIN} className="font-medium text-primary underline-offset-2 hover:underline">
          Back to login
        </Link>
      </AuthFooter>
    </div>
  )
}
