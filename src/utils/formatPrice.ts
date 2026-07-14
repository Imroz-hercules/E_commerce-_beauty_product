import { formatCurrency } from './formatCurrency'

export function formatPrice(
  amount: number,
  options?: { currency?: string; locale?: string },
): string {
  return formatCurrency(amount, options?.currency, options?.locale)
}
