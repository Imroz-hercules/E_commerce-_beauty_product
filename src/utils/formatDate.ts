import { DEFAULT_LOCALE } from '@/constants'

interface FormatDateOptions {
  locale?: string
  dateStyle?: 'full' | 'long' | 'medium' | 'short'
  timeStyle?: 'full' | 'long' | 'medium' | 'short'
}

export function formatDate(
  value: string | number | Date,
  options: FormatDateOptions = {},
): string {
  const { locale = DEFAULT_LOCALE, dateStyle = 'medium', timeStyle } = options
  const date = value instanceof Date ? value : new Date(value)

  return new Intl.DateTimeFormat(locale, {
    dateStyle,
    ...(timeStyle ? { timeStyle } : {}),
  }).format(date)
}
