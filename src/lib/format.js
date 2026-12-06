const AR = 'ar-EG'
const EN = 'en-US'

export function formatMoney(amount, currency = 'EGP', lang = 'ar') {
  const value = Number(amount) || 0
  try {
    return new Intl.NumberFormat(lang === 'ar' ? AR : EN, {
      style: 'currency',
      currency,
      maximumFractionDigits: 2
    }).format(value)
  } catch {
    return `${value.toFixed(2)} ${currency}`
  }
}

export function formatDate(value, lang = 'ar') {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(lang === 'ar' ? AR : EN, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date)
}
