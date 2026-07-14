import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/constants'
import { registerSchema, type RegisterFormValues } from '@/schemas/auth'
import { useAuthStore } from '@/store'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PasswordInput } from './PasswordInput'
import { PasswordStrength } from './PasswordStrength'
import { ErrorMessage } from './ErrorMessage'
import { LoadingOverlay } from './LoadingOverlay'
import { AuthFooter } from './AuthFooter'
import { toast } from '@/store'

export function RegisterForm() {
  const navigate = useNavigate()
  const registerUser = useAuthStore((s) => s.register)
  const isLoading = useAuthStore((s) => s.isLoading)
  const error = useAuthStore((s) => s.error)
  const clearError = useAuthStore((s) => s.clearError)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      mobile: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
    mode: 'onChange',
  })

  const password = useWatch({ control, name: 'password' }) ?? ''

  const onSubmit = handleSubmit(async (values) => {
    clearError()
    const ok = await registerUser(values)
    if (ok) {
      toast({ title: 'Account created. Welcome!', variant: 'success' })
      navigate(ROUTES.ACCOUNT_CREATED, { replace: true })
      return
    }
  })

  return (
    <div
      className="relative"
    >
      <LoadingOverlay visible={isLoading} label="Creating account…" />
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error ? <ErrorMessage>{error}</ErrorMessage> : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="First name"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <Input
            label="Last name"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Mobile number"
          type="tel"
          autoComplete="tel"
          placeholder="+1 555 000 0000"
          error={errors.mobile?.message}
          {...register('mobile')}
        />

        <PasswordInput
          label="Password"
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

        <label className="flex items-start gap-2 text-sm text-text">
          <input
            type="checkbox"
            className="mt-0.5 size-4 rounded border-border accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            aria-invalid={errors.acceptTerms ? true : undefined}
            {...register('acceptTerms')}
          />
          <span>
            I accept the{' '}
            <Link to={ROUTES.TERMS_AND_CONDITIONS} className="font-medium text-primary underline-offset-2 hover:underline">
              Terms &amp; Conditions
            </Link>
          </span>
        </label>
        {errors.acceptTerms ? (
          <p className="text-xs text-danger" role="alert">
            {errors.acceptTerms.message}
          </p>
        ) : null}

        <Button type="submit" fullWidth size="lg" isLoading={isLoading} className="transition-transform hover:scale-[1.01] active:scale-[0.99]">
          Register
        </Button>
      </form>

      <AuthFooter>
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className="font-medium text-primary underline-offset-2 hover:underline">
          Login
        </Link>
      </AuthFooter>
    </div>
  )
}
