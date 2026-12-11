export function formatNumber(value: number, digits = 0) {
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)
}

export function formatMeasure(value: number | null, digits = 1) {
  return value === null ? 'No data' : new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(value)
}

export function conciseMoney(value: number) {
  if (value >= 1e9) return { value: formatNumber(value / 1e9, 2), unit: 'billion USD' }
  if (value >= 1e6) return { value: formatNumber(value / 1e6, 2), unit: 'million USD' }
  return { value: formatNumber(value), unit: 'USD' }
}
