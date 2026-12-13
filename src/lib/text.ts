export const pad2 = (n: number) => String(n).padStart(2, '0')

export function today(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

/** 2026-12-13 -> 13.12.2026 */
export const formatDate = (iso: string) => iso.split('-').reverse().join('.')

/** Qidiruv uchun: katta-kichik harf va o'/oʻ/o‘/o` farqini yo'qotadi. */
export const normalize = (s: string) =>
  s.toLowerCase().replace(/['`´ʻʼ‘’]/g, '').replace(/\s+/g, ' ').trim()

/** Yil bo'sh bo'lishi yoki 1800 bilan joriy yil orasida bo'lishi kerak. */
export function isValidYear(year: string): boolean {
  if (year === '') return true
  return /^\d{4}$/.test(year) && +year >= 1800 && +year <= new Date().getFullYear()
}
