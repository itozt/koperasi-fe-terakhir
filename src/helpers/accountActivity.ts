export type AccountAction = 'CREATE' | 'READ' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT'

export type AccountActivity = {
  id: string
  createdAt: string
  router: string
  description: string
  action: AccountAction
}

const ACTIVITY_KEY = 'koperasi.account.activity.v2'

function safeDate(s: unknown): string {
  const raw = String(s ?? '')
  const dt = new Date(raw)
  if (Number.isNaN(dt.getTime())) return new Date().toISOString()
  return dt.toISOString()
}

export function loadAccountActivity(): AccountActivity[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed
      .filter(Boolean)
      .filter((x) => typeof x === 'object')
      .map((x: Record<string, unknown>) => ({
        id: String(x.id ?? ''),
        createdAt: safeDate(x.createdAt),
        router: String(x.router ?? '-'),
        description: String(x.description ?? '-'),
        action: (String(x.action ?? 'READ').toUpperCase() as AccountAction) ?? 'READ',
      }))
      .filter((x) => x.id)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  } catch {
    return []
  }
}

export function saveAccountActivity(entry: AccountActivity): boolean {
  if (typeof window === 'undefined') return false
  try {
    const current = loadAccountActivity()
    const next = [entry, ...current].slice(0, 800)
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(next))
    return true
  } catch {
    return false
  }
}
