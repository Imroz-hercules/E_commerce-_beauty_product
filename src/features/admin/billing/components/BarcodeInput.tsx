import { useState, useRef, useEffect, type KeyboardEvent } from 'react'
import { Input } from '@/components/ui/Input'

interface BarcodeInputProps {
  onScan: (barcode: string) => void
  placeholder?: string
  disabled?: boolean
}

export function BarcodeInput({ onScan, placeholder = 'Scan barcode...', disabled }: BarcodeInputProps) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!disabled) {
      inputRef.current?.focus()
    }
  }, [disabled])

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && value.trim()) {
      e.preventDefault()
      onScan(value.trim())
      setValue('')
      inputRef.current?.focus()
    }
  }

  return (
    <Input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      disabled={disabled}
      className="font-mono"
    />
  )
}
