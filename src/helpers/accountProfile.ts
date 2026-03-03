export type AccountProfile = {
  name: string
  username: string
  email: string
  phone: string
  role: string
  password: string
  photoDataUrl: string | null
}

const PROFILE_KEY = 'koperasi.account.profile.v1'

export function getDefaultAccountProfile(): AccountProfile {
  return {
    name: 'Nama Pengguna',
    username: 'username',
    email: 'user@email.com',
    phone: '08xxxxxxxxxx',
    role: 'Kasir',
    password: '********',
    photoDataUrl: null,
  }
}

export function loadAccountProfile(): AccountProfile {
  if (typeof window === 'undefined') return getDefaultAccountProfile()
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    if (!raw) return getDefaultAccountProfile()
    const p = JSON.parse(raw)
    if (!p || typeof p !== 'object') return getDefaultAccountProfile()

    return {
      name: String(p.name ?? 'Nama Pengguna'),
      username: String(p.username ?? 'username'),
      email: String(p.email ?? 'user@email.com'),
      phone: String(p.phone ?? '08xxxxxxxxxx'),
      role: String(p.role ?? 'Kasir'),
      password: String(p.password ?? '********'),
      photoDataUrl: p.photoDataUrl ? String(p.photoDataUrl) : null,
    }
  } catch {
    return getDefaultAccountProfile()
  }
}

export function saveAccountProfile(profile: AccountProfile): boolean {
  if (typeof window === 'undefined') return false
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
    try {
      window.dispatchEvent(new CustomEvent('koperasi:profile-updated'))
    } catch {
      // ignore
    }
    return true
  } catch {
    return false
  }
}
