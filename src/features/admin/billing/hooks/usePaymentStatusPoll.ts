import { useEffect, useRef } from 'react'
import { getPaymentStatus } from '../services/billingService'
import { isPaymentTerminal } from '../types/billing'

interface UsePaymentStatusPollOptions {
  paymentId: string | null
  enabled: boolean
  onStatusChange: (status: string) => void
  intervalMs?: number
}

export function usePaymentStatusPoll({
  paymentId,
  enabled,
  onStatusChange,
  intervalMs = 2000,
}: UsePaymentStatusPollOptions) {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const lastStatusRef = useRef<string | null>(null)

  useEffect(() => {
    if (!enabled || !paymentId) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      return
    }

    const poll = async () => {
      try {
        const result = await getPaymentStatus(paymentId)
        if (result.status !== lastStatusRef.current) {
          lastStatusRef.current = result.status
          onStatusChange(result.status)
        }

        if (isPaymentTerminal(result.status)) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current)
            intervalRef.current = null
          }
        }
      } catch (error) {
        console.error('Payment status poll error:', error)
      }
    }

    void poll()
    intervalRef.current = setInterval(poll, intervalMs)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [paymentId, enabled, onStatusChange, intervalMs])
}
