/**
 * SHU shared helpers — single source for formatting & utility functions
 * used across all SHU pages.
 */

/* ──────────── Currency ──────────── */

export function formatCurrencyIDR(lang: string, value: number): string {
  const safe = Number.isFinite(value) ? value : 0
  const locale = lang === 'en' ? 'en-US' : 'id-ID'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(safe)
}

/* ──────────── Date / Time ──────────── */

export function formatDateTime(lang: string, iso: string): string {
  const dt = new Date(iso)
  if (Number.isNaN(dt.getTime())) return '-'
  const locale = lang === 'en' ? 'en-US' : 'id-ID'
  return dt.toLocaleString(locale, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/* ──────────── Terbilang (number → Indonesian words) ──────────── */

export function terbilang(n: number): string {
  if (n === 0) return 'nol'
  const s = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas']
  if (n < 12) return s[n]
  if (n < 20) return s[n - 10] + ' belas'
  if (n < 100) return s[Math.floor(n / 10)] + ' puluh' + (n % 10 ? ' ' + s[n % 10] : '')
  if (n < 200) return 'seratus' + (n - 100 > 0 ? ' ' + terbilang(n - 100) : '')
  if (n < 1000) return s[Math.floor(n / 100)] + ' ratus' + (n % 100 ? ' ' + terbilang(n % 100) : '')
  if (n < 2000) return 'seribu' + (n - 1000 > 0 ? ' ' + terbilang(n - 1000) : '')
  if (n < 1_000_000) return terbilang(Math.floor(n / 1000)) + ' ribu' + (n % 1000 ? ' ' + terbilang(n % 1000) : '')
  if (n < 1_000_000_000) return terbilang(Math.floor(n / 1_000_000)) + ' juta' + (n % 1_000_000 ? ' ' + terbilang(n % 1_000_000) : '')
  return terbilang(Math.floor(n / 1_000_000_000)) + ' miliar' + (n % 1_000_000_000 ? ' ' + terbilang(n % 1_000_000_000) : '')
}

/* ──────────── Available fiscal years ──────────── */

/**
 * Returns a list of fiscal years for the year selector.
 * TODO: API — replace with dynamic list from: GET /api/shu/fiscal-years
 */
export function getAvailableFiscalYears(): number[] {
  return [2022, 2023, 2024, 2025, 2026]
}
