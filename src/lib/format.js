const currency = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const dayFormat = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' })
const monthFormat = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' })
const shortMonthFormat = new Intl.DateTimeFormat('tr-TR', { month: 'short' })

// Tutarlar kurus cinsinden tamsayi olarak saklanir (kayan nokta hatasini onlemek icin).
export function formatMoney(kurus) {
  return currency.format(kurus / 100)
}

// "2026-11-05" gibi bir tarihi yerel saat diliminde Date nesnesine cevirir.
// new Date("2026-11-05") UTC kabul ettigi icin gun kayabilir; bu yuzden elle parcaliyoruz.
export function parseDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatDay(iso) {
  return dayFormat.format(parseDate(iso))
}

// monthKey: "2026-11"
export function formatMonth(monthKey) {
  const [y, m] = monthKey.split('-').map(Number)
  const text = monthFormat.format(new Date(y, m - 1, 1))
  return text.charAt(0).toLocaleUpperCase('tr-TR') + text.slice(1)
}

export function formatShortMonth(monthKey) {
  const [y, m] = monthKey.split('-').map(Number)
  return shortMonthFormat.format(new Date(y, m - 1, 1))
}

function pad(n) {
  return String(n).padStart(2, '0')
}

export function todayIso() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function currentMonthKey() {
  return todayIso().slice(0, 7)
}

export function shiftMonth(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

// Kullanicinin yazdigi tutari ("1.250,50", "1250.5", "1250") kurusa cevirir.
// Gecersizse null doner.
export function parseAmount(text) {
  const cleaned = String(text).trim().replace(/\s/g, '')
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+([.,]\d{1,2})?$/.test(cleaned)) return null

  let normalized = cleaned
  if (cleaned.includes(',')) {
    // Turkce bicim: nokta binlik ayirici, virgul ondalik.
    normalized = cleaned.replace(/\./g, '').replace(',', '.')
  } else if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    // "1.250" gibi: binlik ayirici olarak kabul et.
    normalized = cleaned.replace(/\./g, '')
  }

  const value = Math.round(Number(normalized) * 100)
  if (!Number.isFinite(value) || value <= 0) return null
  return value
}
