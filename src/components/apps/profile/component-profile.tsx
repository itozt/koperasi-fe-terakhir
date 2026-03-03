'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Image from 'next/image'
import { Camera, Pencil } from 'lucide-react'
import { toast } from 'sonner'
import { PanelHeader, Modal, DataTable } from '@/components/kop-ui'
import type { TableColumn } from '@/components/kop-ui'
import { DownloadDropdown } from '@/components/kop-ui'
import { loadAccountActivity, saveAccountActivity, type AccountAction, type AccountActivity } from '@/helpers/accountActivity'
import { loadAccountProfile, saveAccountProfile, type AccountProfile } from '@/helpers/accountProfile'

/* ─── Date helpers ─── */

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function endOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(23, 59, 59, 999)
  return x
}

function startOfIsoWeek(d: Date) {
  const x = startOfDay(d)
  const day = x.getDay()
  const diff = (day + 6) % 7
  x.setDate(x.getDate() - diff)
  return x
}

function startOfMonth(d: Date) {
  const x = startOfDay(d)
  x.setDate(1)
  return x
}

function startOfYear(d: Date) {
  const x = startOfDay(d)
  x.setMonth(0, 1)
  return x
}

function formatDateTimeLabel(iso: string) {
  const dt = new Date(iso)
  if (Number.isNaN(dt.getTime())) return '-'
  const yyyy = dt.getFullYear()
  const mm = String(dt.getMonth() + 1).padStart(2, '0')
  const dd = String(dt.getDate()).padStart(2, '0')
  const hh = String(dt.getHours()).padStart(2, '0')
  const mi = String(dt.getMinutes()).padStart(2, '0')
  const ss = String(dt.getSeconds()).padStart(2, '0')
  return `${yyyy}/${mm}/${dd} ${hh}:${mi}:${ss}`
}

/* ─── Action badge ─── */

function actionBadge(action: AccountAction) {
  const base = 'inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide border'
  const map: Record<AccountAction, string> = {
    CREATE: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    READ: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30',
    UPDATE: 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/30',
    DELETE: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30',
    LOGIN: 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/30',
    LOGOUT: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/30',
  }
  const label: Record<AccountAction, string> = {
    CREATE: 'CREATE',
    READ: 'READ',
    UPDATE: 'UPDATE',
    DELETE: 'DELETE',
    LOGIN: 'LOG IN',
    LOGOUT: 'LOG OUT',
  }
  return <span className={`${base} ${map[action]}`}>{label[action]}</span>
}

/* ─── Helpers ─── */

function initialsFromName(name: string) {
  const parts = String(name ?? '').trim().split(/\s+/).filter(Boolean)
  const a = parts[0]?.[0] ?? 'U'
  const b = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
  return (a + b).toUpperCase()
}

function isValidEmail(email: string) {
  const v = email.trim()
  if (!v) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

/* ─── Page Component ─── */

export default function ProfilPage() {
  const { t } = useTranslation()

  const [profile, setProfile] = useState<AccountProfile | null>(null)
  const [activity, setActivity] = useState<AccountActivity[]>([])

  const [range, setRange] = useState<'all' | 'today' | 'week' | 'month' | 'year' | 'custom'>('all')
  const [fromDate, setFromDate] = useState<string>('')
  const [toDate, setToDate] = useState<string>('')

  const [editOpen, setEditOpen] = useState(false)
  const [draft, setDraft] = useState<{
    name: string
    username: string
    email: string
    phone: string
    role: string
    password: string
    confirmPassword: string
    photoDataUrl: string | null
  } | null>(null)
  const [editError, setEditError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    setProfile(loadAccountProfile())
    setActivity(loadAccountActivity())
  }, [])

  /* ─── Filtered activity ─── */

  const filteredActivity = useMemo(() => {
    const all = activity
    if (range === 'all') return all

    let start: Date | null = null
    let end: Date | null = null
    const n = new Date()

    if (range === 'today') {
      start = startOfDay(n)
      end = endOfDay(n)
    } else if (range === 'week') {
      start = startOfIsoWeek(n)
      end = endOfDay(n)
    } else if (range === 'month') {
      start = startOfMonth(n)
      end = endOfDay(n)
    } else if (range === 'year') {
      start = startOfYear(n)
      end = endOfDay(n)
    } else if (range === 'custom') {
      if (fromDate) start = startOfDay(new Date(fromDate))
      if (toDate) end = endOfDay(new Date(toDate))
    }

    return all.filter((r) => {
      const dt = r.createdAt ? new Date(r.createdAt) : null
      if (!dt || Number.isNaN(dt.getTime())) return false
      if (start && dt < start) return false
      if (end && dt > end) return false
      return true
    })
  }, [activity, range, fromDate, toDate])

  /* ─── Table ─── */

  type ActivityRow = {
    id: string
    dateTimeMs: number
    dateTimeLabel: string
    router: string
    description: string
    action: AccountAction
  }

  const tableRows = useMemo<ActivityRow[]>(() => {
    return filteredActivity.map((r) => {
      const dt = r.createdAt ? new Date(r.createdAt) : null
      const ms = dt && !Number.isNaN(dt.getTime()) ? dt.getTime() : 0
      return {
        id: r.id,
        dateTimeMs: ms,
        dateTimeLabel: formatDateTimeLabel(r.createdAt),
        router: String(r.router ?? '-'),
        description: String(r.description ?? '-'),
        action: r.action,
      }
    })
  }, [filteredActivity])

  const columns: Array<TableColumn<ActivityRow>> = useMemo(
    () => [
      {
        key: 'dateTimeMs',
        label: t('profile.field.date'),
        className: 'min-w-[190px]',
        render: (r) => <span className="tabular-nums">{r.dateTimeLabel}</span>,
      },
      { key: 'router', label: t('profile.field.router'), className: 'min-w-[140px]' },
      { key: 'description', label: t('profile.field.description'), className: 'min-w-[320px]' },
      {
        key: 'action',
        label: t('profile.field.action'),
        className: 'min-w-[120px]',
        render: (r) => actionBadge(r.action),
      },
    ],
    [t]
  )

  const visibleKeys = useMemo(() => columns.map((c) => c.key), [columns])

  /* ─── Download data ─── */

  const downloadHeaders = [t('profile.field.date'), t('profile.field.router'), t('profile.field.description'), t('profile.field.action')]
  const downloadRows = filteredActivity.map((r) => [formatDateTimeLabel(r.createdAt), r.router, r.description, r.action])

  /* ─── Edit profile ─── */

  function openEdit() {
    if (!profile) return
    setEditError(null)
    setDraft({
      name: profile.name,
      username: profile.username,
      email: profile.email,
      phone: profile.phone,
      role: profile.role,
      password: '',
      confirmPassword: '',
      photoDataUrl: profile.photoDataUrl,
    })
    setEditOpen(true)
  }

  function closeEdit() {
    setEditOpen(false)
    setDraft(null)
    setEditError(null)
  }

  async function onPickPhoto(file: File) {
    const reader = new FileReader()
    const dataUrl: string = await new Promise((resolve, reject) => {
      reader.onerror = () => reject(new Error(t('profile.failedToReadFile')))
      reader.onload = () => resolve(String(reader.result ?? ''))
      reader.readAsDataURL(file)
    })
    setDraft((d) => (d ? { ...d, photoDataUrl: dataUrl } : d))
  }

  function submitEdit() {
    if (!profile || !draft) return
    setEditError(null)

    const name = draft.name.trim()
    const username = draft.username.trim()
    const email = draft.email.trim()
    const phone = draft.phone.trim()
    const role = draft.role.trim() || 'Kasir'

    if (!name) return setEditError(t('profile.validation.nameRequired'))
    if (!username) return setEditError(t('profile.validation.usernameRequired'))
    if (!isValidEmail(email)) return setEditError(t('profile.validation.emailInvalid'))
    if (!phone) return setEditError(t('profile.validation.phoneRequired'))

    const password = draft.password.trim()
    const confirm = draft.confirmPassword.trim()
    if ((password || confirm) && password !== confirm) {
      return setEditError(t('profile.validation.passwordMismatch'))
    }

    const next: AccountProfile = {
      ...profile,
      name,
      username,
      email,
      phone,
      role,
      photoDataUrl: draft.photoDataUrl,
      password: password ? password : profile.password,
    }

    const ok = saveAccountProfile(next)
    if (!ok) {
      setEditError(t('profile.saveFailedInline'))
      toast.error(t('profile.saveFailedToast'))
      return
    }

    setProfile(next)

    const entry: AccountActivity = {
      id: `act-${Date.now()}`,
      createdAt: new Date().toISOString(),
      router: 'PROFIL',
      description: t('profile.activity.updatedProfile'),
      action: 'UPDATE',
    }
    saveAccountActivity(entry)
    setActivity(loadAccountActivity())

    toast.success(t('profile.saveSuccessToast'))
    closeEdit()
  }

  /* ─── Render ─── */

  return (
    <div className="p-2 md:p-3 space-y-2">
      {/* Profile card */}
      <div className="bg-panel border border-stroke rounded-xl overflow-hidden">
        <div className="p-3">
          <PanelHeader title={t('profile.title')} />
        </div>

        <div className="grid lg:grid-cols-[320px,1fr]">
          {/* Left: photo */}
          <div className="p-4 border-t border-stroke lg:border-t-0 lg:border-r border-stroke">
            <div className="flex flex-col items-center gap-3">
              {profile?.photoDataUrl ? (
                <Image
                  src={profile.photoDataUrl}
                  alt={t('profile.photoAlt')}
                  width={144}
                  height={144}
                  unoptimized={String(profile.photoDataUrl).startsWith('data:')}
                  className="w-36 h-36 rounded-full object-cover border border-stroke"
                />
              ) : (
                <div className="w-36 h-36 rounded-full border border-stroke bg-black/[0.03] dark:bg-white/[0.06] flex items-center justify-center">
                  <div className="text-3xl font-bold text-font-teks-tipis">{initialsFromName(profile?.name ?? 'User')}</div>
                </div>
              )}

              <button
                type="button"
                onClick={openEdit}
                className="px-4 py-2 rounded-lg border border-stroke text-sm text-font-teks-standar hover:bg-black/[0.03] dark:hover:bg-white/[0.06] inline-flex items-center gap-2"
              >
                <Pencil className="w-4 h-4 text-font-teks-tipis" strokeWidth={1.6} />
                <span>{t('profile.editAction')}</span>
              </button>
            </div>
          </div>

          {/* Right: info grid */}
          <div className="p-4 border-t border-stroke lg:border-t-0">
            <div className="grid sm:grid-cols-2 gap-x-10 gap-y-4 text-sm">
              <div>
                <div className="text-font-teks-tipis">{t('profile.field.name')}</div>
                <div className="mt-0.5 text-font-teks-tebal font-semibold">{profile?.name ?? '-'}</div>
              </div>
              <div>
                <div className="text-font-teks-tipis">{t('profile.field.email')}</div>
                <div className="mt-0.5 text-font-teks-tebal font-semibold break-all">{profile?.email ?? '-'}</div>
              </div>
              <div>
                <div className="text-font-teks-tipis">{t('profile.field.username')}</div>
                <div className="mt-0.5 text-font-teks-tebal font-semibold">{profile?.username ?? '-'}</div>
              </div>
              <div>
                <div className="text-font-teks-tipis">{t('profile.field.phone')}</div>
                <div className="mt-0.5 text-font-teks-tebal font-semibold">{profile?.phone ?? '-'}</div>
              </div>
              <div>
                <div className="text-font-teks-tipis">{t('profile.field.password')}</div>
                <div className="mt-0.5 text-font-teks-tebal font-semibold">{profile?.password ? '••••••••' : '-'}</div>
              </div>
              <div>
                <div className="text-font-teks-tipis">{t('profile.field.role')}</div>
                <div className="mt-0.5 text-font-teks-tebal font-semibold">{profile?.role ?? '-'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Activity history */}
      <div className="bg-panel border border-stroke rounded-xl p-3">
        <PanelHeader
          title={t('profile.accountHistory')}
          actions={
            <DownloadDropdown
              filenameBase="riwayat-akun"
              headers={downloadHeaders}
              rows={downloadRows}
            />
          }
        />

        {/* Date range filters */}
        <div className="mt-2 flex items-center gap-2 flex-wrap">
          {(
            [
              { key: 'all', label: t('profile.filter.all') },
              { key: 'today', label: t('profile.filter.today') },
              { key: 'week', label: t('profile.filter.thisWeek') },
              { key: 'month', label: t('profile.filter.thisMonth') },
              { key: 'year', label: t('profile.filter.thisYear') },
              { key: 'custom', label: t('profile.filter.range') },
            ] as Array<{ key: typeof range; label: string }>
          ).map((b) => {
            const active = range === b.key
            const isCustom = b.key === 'custom'
            return (
              <React.Fragment key={b.key}>
                <button
                  type="button"
                  onClick={() => setRange(b.key)}
                  className={
                    'text-xs px-2.5 py-1.5 rounded-lg border transition-colors ' +
                    (active
                      ? 'bg-emerald-700 text-white border-transparent shadow-sm'
                      : 'border-stroke hover:bg-black/[0.03] dark:hover:bg-white/[0.06]')
                  }
                >
                  {b.label}
                </button>

                {isCustom && range === 'custom' ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="h-9 text-xs px-2.5 rounded-lg border border-stroke bg-transparent text-font-teks-standar transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent"
                      aria-label={t('profile.filter.fromDate')}
                    />
                    <span className="text-xs text-font-teks-tipis">{t('profile.filter.until')}</span>
                    <input
                      type="date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      className="h-9 text-xs px-2.5 rounded-lg border border-stroke bg-transparent text-font-teks-standar transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent"
                      aria-label={t('profile.filter.toDate')}
                    />
                  </div>
                ) : null}
              </React.Fragment>
            )
          })}
        </div>

        <div className="mt-3">
          <DataTable
            columns={columns}
            visibleKeys={visibleKeys}
            rows={tableRows}
            getRowId={(r) => r.id}
            stickyHeader
            pageSize={10}
            defaultSortKey="dateTimeMs"
            defaultSortDir="desc"
            maxHeightClassName="max-h-[52vh]"
            emptyText={t('profile.noAccountHistory')}
          />
        </div>
      </div>

      {/* Edit profile modal */}
      <Modal
        open={editOpen}
        onClose={closeEdit}
        title={t('profile.editTitle')}
        widthClassName="max-w-xl"
        footer={
          <>
            <button
              type="button"
              onClick={closeEdit}
              className="px-4 py-2 rounded-lg border border-stroke text-font-teks-standar hover:bg-black/[0.03] dark:hover:bg-white/[0.06]"
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={submitEdit}
              className="px-4 py-2 rounded-lg bg-emerald-700 hover:brightness-110 text-white font-semibold"
            >
              {t('save')}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-col items-center gap-2">
            {draft?.photoDataUrl ? (
              <Image
                src={draft.photoDataUrl}
                alt={t('profile.photoPreviewAlt')}
                width={64}
                height={64}
                unoptimized={String(draft.photoDataUrl).startsWith('data:')}
                className="w-16 h-16 rounded-full object-cover border border-stroke"
              />
            ) : (
              <div className="w-16 h-16 rounded-full border border-stroke bg-black/[0.03] dark:bg-white/[0.06] flex items-center justify-center">
                <div className="text-sm font-bold text-font-teks-tipis">{initialsFromName(draft?.name ?? profile?.name ?? 'User')}</div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (!f) return
                void onPickPhoto(f)
              }}
            />
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg border border-stroke text-xs text-font-teks-standar hover:bg-black/[0.03] dark:hover:bg-white/[0.06] inline-flex items-center gap-2"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="w-4 h-4 text-font-teks-tipis" strokeWidth={1.6} />
              {t('profile.changePhoto')}
            </button>
          </div>

          {editError ? <div className="text-xs text-red-600">{editError}</div> : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <div className="text-xs text-font-teks-tipis mb-1">{t('profile.field.name')}</div>
              <input
                type="text"
                className="w-full h-10 px-3 rounded-lg border border-stroke bg-panel text-sm text-font-teks-standar focus:outline-none"
                value={draft?.name ?? ''}
                onChange={(e) => setDraft((d) => (d ? { ...d, name: e.target.value } : d))}
              />
            </div>

            <div>
              <div className="text-xs text-font-teks-tipis mb-1">{t('profile.field.username')}</div>
              <input
                type="text"
                className="w-full h-10 px-3 rounded-lg border border-stroke bg-panel text-sm text-font-teks-standar focus:outline-none"
                value={draft?.username ?? ''}
                onChange={(e) => setDraft((d) => (d ? { ...d, username: e.target.value } : d))}
              />
            </div>

            <div>
              <div className="text-xs text-font-teks-tipis mb-1">{t('profile.field.email')}</div>
              <input
                type="email"
                className="w-full h-10 px-3 rounded-lg border border-stroke bg-panel text-sm text-font-teks-standar focus:outline-none"
                value={draft?.email ?? ''}
                onChange={(e) => setDraft((d) => (d ? { ...d, email: e.target.value } : d))}
              />
            </div>

            <div>
              <div className="text-xs text-font-teks-tipis mb-1">{t('profile.field.phone')}</div>
              <input
                type="tel"
                className="w-full h-10 px-3 rounded-lg border border-stroke bg-panel text-sm text-font-teks-standar focus:outline-none"
                value={draft?.phone ?? ''}
                onChange={(e) => setDraft((d) => (d ? { ...d, phone: e.target.value } : d))}
              />
            </div>

            <div>
              <div className="text-xs text-font-teks-tipis mb-1">{t('profile.field.role')}</div>
              <input
                type="text"
                className="w-full h-10 px-3 rounded-lg border border-stroke bg-panel text-sm text-font-teks-standar focus:outline-none"
                value={draft?.role ?? ''}
                onChange={(e) => setDraft((d) => (d ? { ...d, role: e.target.value } : d))}
              />
            </div>

            <div>
              <div className="text-xs text-font-teks-tipis mb-1">{t('profile.field.password')}</div>
              <input
                type="password"
                className="w-full h-10 px-3 rounded-lg border border-stroke bg-panel text-sm text-font-teks-standar focus:outline-none"
                value={draft?.password ?? ''}
                onChange={(e) => setDraft((d) => (d ? { ...d, password: e.target.value } : d))}
                placeholder={t('profile.passwordOptionalHint')}
              />
            </div>

            <div>
              <div className="text-xs text-font-teks-tipis mb-1">{t('profile.confirmPassword')}</div>
              <input
                type="password"
                className="w-full h-10 px-3 rounded-lg border border-stroke bg-panel text-sm text-font-teks-standar focus:outline-none"
                value={draft?.confirmPassword ?? ''}
                onChange={(e) => setDraft((d) => (d ? { ...d, confirmPassword: e.target.value } : d))}
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
