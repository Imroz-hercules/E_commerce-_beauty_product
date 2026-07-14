import { useCallback, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ROUTES } from '@/constants'
import { authService, getPendingEmail } from '@/services/auth'
import { AuthHeader, ErrorMessage, LoadingOverlay, SuccessMessage } from '@/components/auth'
import { Button } from '@/components/ui/Button'

export function VerifyEmailPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const email = params.get('email') ?? getPendingEmail() ?? ''
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'failed'>('idle')
  const [message, setMessage] = useState('')

  const verify = useCallback(async () => {
    if (!email) {
      setStatus('failed')
      setMessage('No email found for verification.')
      return
    }
    setStatus('loading')
    const result = await authService.verifyEmail(email)
    setStatus(result.success ? 'success' : 'failed')
    setMessage(result.message)
  }, [email])

  return (
    <div
      className="relative"
    >
      <LoadingOverlay visible={status === 'loading'} label="Verifying email…" />
      <AuthHeader
        title="Email verification"
        description={email ? `Verify ${email} to activate your account.` : 'Confirm your email address to continue.'}
      />

      {status === 'idle' ? (
        <div className="space-y-4">
          <p className="text-center text-sm text-text-muted">
            Click below to confirm your email. This mock flow simulates a verification link.
          </p>
          <Button fullWidth size="lg" onClick={() => void verify()}>
            Verify email
          </Button>
        </div>
      ) : null}

      {status === 'success' ? (
        <div className="space-y-4">
          <SuccessMessage>{message}</SuccessMessage>
          <Button fullWidth onClick={() => navigate(ROUTES.ACCOUNT_CREATED)}>
            Continue
          </Button>
        </div>
      ) : null}

      {status === 'failed' ? (
        <div className="space-y-4">
          <ErrorMessage>{message}</ErrorMessage>
          <Button fullWidth variant="outline" onClick={() => void verify()}>
            Resend email / retry
          </Button>
          <p className="text-center text-sm text-text-muted">
            Or verify via{' '}
            <Link
              to={`${ROUTES.VERIFY_OTP}?email=${encodeURIComponent(email)}&flow=register`}
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              OTP
            </Link>
          </p>
        </div>
      ) : null}
    </div>
  )
}
