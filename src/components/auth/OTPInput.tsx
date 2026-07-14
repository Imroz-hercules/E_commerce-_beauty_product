import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react'
import { cn } from '@/utils'

interface OTPInputProps {
  length?: number
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  error?: string
  className?: string
}

export function OTPInput({
  length = 6,
  value,
  onChange,
  disabled,
  error,
  className,
}: OTPInputProps) {
  const baseId = useId()
  const inputsRef = useRef<Array<HTMLInputElement | null>>([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  const focusIndex = useCallback((index: number) => {
    inputsRef.current[index]?.focus()
    inputsRef.current[index]?.select()
  }, [])

  const updateDigit = useCallback(
    (index: number, digit: string) => {
      const next = digits.slice()
      next[index] = digit
      onChange(next.join('').slice(0, length))
    },
    [digits, length, onChange],
  )

  const handleChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1)
    updateDigit(index, digit)
    if (digit && index < length - 1) focusIndex(index + 1)
  }

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      if (digits[index]) {
        updateDigit(index, '')
      } else if (index > 0) {
        focusIndex(index - 1)
        updateDigit(index - 1, '')
      }
      event.preventDefault()
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      focusIndex(index - 1)
      event.preventDefault()
    }
    if (event.key === 'ArrowRight' && index < length - 1) {
      focusIndex(index + 1)
      event.preventDefault()
    }
  }

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault()
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    onChange(pasted)
    focusIndex(Math.min(pasted.length, length) - 1)
  }

  useEffect(() => {
    if (!disabled) focusIndex(0)
  }, [disabled, focusIndex])

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex justify-center gap-2 sm:gap-3" role="group" aria-label="One-time password">
        {digits.map((digit, index) => (
          <input
            key={`${baseId}-${index}`}
            ref={(el) => {
              inputsRef.current[index] = el
            }}
            id={`${baseId}-${index}`}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            value={digit}
            disabled={disabled}
            aria-label={`Digit ${index + 1} of ${length}`}
            aria-invalid={error ? true : undefined}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            className={cn(
              'size-11 rounded-md border border-border bg-surface text-center font-display text-lg font-semibold text-text outline-none transition-[border-color,box-shadow,transform] focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 sm:size-12',
              error && 'border-danger focus-visible:border-danger focus-visible:ring-danger/30',
            )}
          />
        ))}
      </div>
      {error ? (
        <p className="text-center text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
