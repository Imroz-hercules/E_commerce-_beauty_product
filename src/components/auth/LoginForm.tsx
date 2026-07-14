import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/constants'
import { loginSchema, type LoginFormValues } from '@/schemas/auth'
import { useAuthStore } from '@/store'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PasswordInput } from './PasswordInput'
import { RememberMe } from './RememberMe'
import { SocialLogin } from './SocialLogin'
import { ErrorMessage } from './ErrorMessage'
import { LoadingOverlay } from './LoadingOverlay'
import { AuthFooter } from './AuthFooter'
import { toast } from '@/store'

interface LoginFormProps {
  redirectTo?: string
}

export function LoginForm({ redirectTo = ROUTES.HOME }: LoginFormProps) {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const isLoading = useAuthStore((s) => s.isLoading)
  const error = useAuthStore((s) => s.error)
  const clearError = useAuthStore((s) => s.clearError)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  })

  const onSubmit = handleSubmit(async (values) => {
    clearError()
    const ok = await login({
      email: values.email,
      password: values.password,
      rememberMe: values.rememberMe,
    })
    if (ok) {
      toast({ title: 'Welcome back!', variant: 'success' })
      navigate(redirectTo, { replace: true })
      return
    }
    const message = useAuthStore.getState().error
    if (message?.includes('verify your email')) {
      navigate(`${ROUTES.VERIFY_EMAIL}?email=${encodeURIComponent(values.email)}`)
    }
  })

  return (
    <div
      className="relative"
    >
      <LoadingOverlay visible={isLoading} label="Signing in…" />
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error ? <ErrorMessage>{error}</ErrorMessage> : null}

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <PasswordInput
          label="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex items-center justify-between gap-3">
          <RememberMe {...register('rememberMe')} />
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="text-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" fullWidth size="lg" isLoading={isLoading} className="transition-transform hover:scale-[1.01] active:scale-[0.99]">
          Login
        </Button>

        <SocialLogin
          disabled={isLoading}
          onGoogleClick={() =>
            toast({
              title: 'Google login placeholder',
              description: 'Will connect to FastAPI OAuth later.',
              variant: 'info',
            })
          }
        />
      </form>

      <AuthFooter>
        Don&apos;t have an account?{' '}
        <Link to={ROUTES.REGISTER} className="font-medium text-primary underline-offset-2 hover:underline">
          Register
        </Link>
      </AuthFooter>
    </div>
  )
}
