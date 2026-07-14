import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ROUTES } from '@/constants'
import { otpSchema, type OtpFormValues } from '@/schemas/auth'
import { authService, getPendingEmail } from '@/services/auth'
import {
  AuthFooter,
  AuthHeader,
  ErrorMessage,
  LoadingOverlay,
  OTPInput,
  SuccessMessage,
} from '@/components/auth'
import { Button } from '@/components/ui/Button'

const OTP_SECONDS = 5 * 60

export function VerifyOtpPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const email = params.get('email') ?? getPendingEmail() ?? ''
  const flow = params.get('flow') === 'reset' ? 'reset' : 'register'

  const [secondsLeft, setSecondsLeft] = useState(OTP_SECONDS)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const expired = secondsLeft <= 0

  const { control, handleSubmit, setValue } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
  })

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s <= 0 ? 0 : s - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60
  const timerLabel = `${minutes}:${String(seconds).padStart(2, '0')}`

  const onSubmit = handleSubmit(async (values) => {
    if (!email) {
      setError('Missing email. Restart from register or forgot password.')
      return
    }
    if (expired) {
      setError('OTP has expired. Please resend a new code.')
      return
    }
    setIsLoading(true)
    setError(null)
    const result = await authService.verifyOTP(email, values.otp)
    setIsLoading(false)
    if (!result.success) {
      setError(result.message)
      if (result.message.toLowerCase().includes('expired')) {
        setSecondsLeft(0)
      }
      return
    }
    setSuccess(result.message)
    if (flow === 'reset') {
      setTimeout(
        () => navigate(`${ROUTES.RESET_PASSWORD}?email=${encodeURIComponent(email)}`),
        800,
      )
    } else {
      await authService.verifyEmail(email)
      setTimeout(() => navigate(ROUTES.ACCOUNT_CREATED), 800)
    }
  })

  const resend = async () => {
    if (!email) return
    setIsLoading(true)
    setError(null)
    const result = await authService.resendOTP(email)
    setIsLoading(false)
    if (!result.success) {
      setError(result.message)
      return
    }
    setSecondsLeft(OTP_SECONDS)
    setValue('otp', '')
    setSuccess(result.message)
  }

  return (
    <div
      className="relative"
    >
      <LoadingOverlay visible={isLoading} label="Verifying OTP…" />
      <AuthHeader
        title="OTP verification"
        description={
          email
            ? `Enter the 6-digit code sent to ${email}. Mock code: 123456`
            : 'Enter the 6-digit verification code.'
        }
      />

      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        {error ? <ErrorMessage>{error}</ErrorMessage> : null}
        {success ? <SuccessMessage>{success}</SuccessMessage> : null}
        {expired ? (
          <ErrorMessage>OTP expired. Request a new code to continue.</ErrorMessage>
        ) : null}

        <Controller
          name="otp"
          control={control}
          render={({ field, fieldState }) => (
            <OTPInput
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
              disabled={isLoading || Boolean(success)}
            />
          )}
        />

        <p className="text-center text-sm text-text-muted" aria-live="polite">
          Code expires in <span className="font-medium text-text">{timerLabel}</span>
        </p>

        <Button type="submit" fullWidth size="lg" isLoading={isLoading} disabled={Boolean(success)}>
          Verify
        </Button>

        <Button
          type="button"
          variant="outline"
          fullWidth
          disabled={isLoading || (!expired && secondsLeft > OTP_SECONDS - 30)}
          onClick={() => void resend()}
        >
          Resend OTP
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
