// Currency Conversion Utilities (Base Currency: USD)

export const EXCHANGE_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  INR: 83.5
}

export const getCurrencySymbol = (currency?: string): string => {
  switch (currency) {
    case 'EUR':
      return '€'
    case 'INR':
      return '₹'
    default:
      return '$'
  }
}

export const convertAmount = (amount: number, targetCurrency?: string): number => {
  const rate = EXCHANGE_RATES[targetCurrency || 'USD'] || 1.0
  return amount * rate
}

export const formatCurrency = (amount: number, targetCurrency?: string): string => {
  const symbol = getCurrencySymbol(targetCurrency)
  const converted = convertAmount(amount, targetCurrency)
  return `${symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}
