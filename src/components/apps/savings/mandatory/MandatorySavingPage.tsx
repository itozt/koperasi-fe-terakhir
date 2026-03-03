'use client'

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { IconChevronDown, IconChevronLeft, IconChevronRight } from '@/components/icons'
import DownloadDropdown from '@/components/kop-ui/DownloadDropdown'
import Modal from '@/components/kop-ui/Modal'
import {
  SIMPANAN_WAJIB_DATA,
  getSimpananWajibSummary,
  formatRupiah,
  type SimpananWajibRow,
} from '../shared/simpananData'

/* ──────────────────────────────────────────── */
/*  KPI card icon SVGs (inline, small)         */
/* ──────────────────────────────────────────── */

const IconCoins = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="8" cy="8" r="6" /><path d="M18.09 10.37A6 6 0 1 1 10.34 18" /><path d="M7 6h1v4" /><path d="m16.71 13.88.7.71-2.82 2.82" />
  </svg>
)
const IconUserCheck = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><polyline points="16 11 18 13 22 9" />
  </svg>
)
const IconAlertTriangle = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" />
  </svg>
)
const IconBanknote = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="12" x="2" y="6" rx="2" /><circle cx="12" cy="12" r="2" /><path d="M6 12h.01M18 12h.01" />
  </svg>
)

/* ──────────────────────────────────────────── */
/*  Button icon SVGs                           */
/* ──────────────────────────────────────────── */

const IconPlus = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M5 12h14" /><path d="M12 5v14" />
  </svg>
)
const IconUsers = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)
const IconSearch = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
  </svg>
)
const IconFilter = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
)

/* ──────────────────────────────────────────── */
/*  Sort arrow component                       */
/* ──────────────────────────────────────────── */

const SortArrows = ({ active, dir }: { active: boolean; dir: 'asc' | 'desc' }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"
    className={`ml-1.5 h-3.5 w-3.5 shrink-0 transition-colors ${active ? 'text-font-teks-standar' : 'text-font-teks-tipis'}`}
  >
    <path d="M8 7l4-4 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      opacity={active ? (dir === 'asc' ? 1 : 0.25) : 0.5} />
    <path d="M16 17l-4 4-4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      opacity={active ? (dir === 'desc' ? 1 : 0.25) : 0.5} />
  </svg>
)

/* ──────────────────────────────────────────── */
/*  KPI card meta                              */
/* ──────────────────────────────────────────── */

const KPI_META = [
  { key: 'totalTerkumpul', icon: IconCoins, bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-600' },
  { key: 'anggotaLunas', icon: IconUserCheck, bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600' },
  { key: 'jumlahTunggakan', icon: IconAlertTriangle, bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600' },
  { key: 'totalTunggakan', icon: IconBanknote, bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-600' },
] as const

/* ──────────────────────────────────────────── */
/*  Table columns definition for sorting       */
/* ──────────────────────────────────────────── */

type SortKey = 'noAnggota' | 'nama' | 'simpPokok' | 'wajibPerBulan' | 'totalWajib' | 'tunggakanBulan'

const SORTABLE_HEADERS: { key: SortKey | null; labelKey: string; align: string; width: string }[] = [
  { key: null, labelKey: 'No', align: 'text-left', width: 'w-[50px]' },
  { key: 'noAnggota', labelKey: 'simpanan.table.noAnggota', align: 'text-left', width: 'w-[12%]' },
  { key: 'nama', labelKey: 'simpanan.table.nama', align: 'text-left', width: 'w-[20%]' },
  { key: 'simpPokok', labelKey: 'simpanan.wajib.table.simpPokok', align: 'text-right', width: 'w-[13%]' },
  { key: 'wajibPerBulan', labelKey: 'simpanan.wajib.table.wajibPerBulan', align: 'text-right', width: 'w-[13%]' },
  { key: 'totalWajib', labelKey: 'simpanan.wajib.table.totalWajib', align: 'text-right', width: 'w-[14%]' },
  { key: 'tunggakanBulan', labelKey: 'simpanan.wajib.table.tunggakan', align: 'text-right', width: 'w-[12%]' },
  { key: null, labelKey: 'simpanan.table.status', align: 'text-center', width: 'w-[10%]' },
]

/* ──────────────────────────────────────────── */
/*  Filter options                             */
/* ──────────────────────────────────────────── */

type StatusFilter = 'semua' | 'lunas' | 'tunggakan'

/* ──────────────────────────────────────────── */
/*  Page                                       */
/* ──────────────────────────────────────────── */

const PAGE_SIZE_OPTIONS = [10, 20, 50, 0]

export default function MandatorySavingPage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('semua')
  const [filterOpen, setFilterOpen] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey | null>('noAnggota')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  // Popup states
  const [showSetoranIndividual, setShowSetoranIndividual] = useState(false)
  const [showSetoranMassal, setShowSetoranMassal] = useState(false)

  // Toast notification
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast({ type, message })
    toastTimer.current = setTimeout(() => setToast(null), 4000)
  }, [])

  useEffect(() => {
    return () => { if (toastTimer.current) clearTimeout(toastTimer.current) }
  }, [])

  // Setoran Individu form state
  const [setoranAnggota, setSetoranAnggota] = useState('')
  const [setoranAnggotaOpen, setSetoranAnggotaOpen] = useState(false)
  const [setoranAnggotaSearch, setSetoranAnggotaSearch] = useState('')
  const [setoranJumlah, setSetoranJumlah] = useState('')
  const [setoranTanggal, setSetoranTanggal] = useState(() => new Date().toISOString().slice(0, 10))
  const [setoranKeterangan, setSetoranKeterangan] = useState('')
  const [setoranError, setSetoranError] = useState<Record<string, string>>({})

  const resetSetoranForm = useCallback(() => {
    setSetoranAnggota('')
    setSetoranAnggotaSearch('')
    setSetoranJumlah('')
    setSetoranTanggal(new Date().toISOString().slice(0, 10))
    setSetoranKeterangan('')
    setSetoranError({})
    setSetoranAnggotaOpen(false)
  }, [])

  const handleSetoranSubmit = useCallback(() => {
    const errors: Record<string, string> = {}
    if (!setoranAnggota) errors.anggota = t('simpanan.wajib.setoran.error.anggota')
    if (!setoranJumlah || Number(setoranJumlah) <= 0) errors.jumlah = t('simpanan.wajib.setoran.error.jumlah')
    if (!setoranTanggal) errors.tanggal = t('simpanan.wajib.setoran.error.tanggal')
    if (Object.keys(errors).length > 0) { setSetoranError(errors); return }
    try {
      // TODO: integrate with API
      setShowSetoranIndividual(false)
      resetSetoranForm()
      showToast('success', t('simpanan.wajib.setoran.toast.success'))
    } catch {
      showToast('error', t('simpanan.wajib.setoran.toast.error'))
    }
  }, [setoranAnggota, setoranJumlah, setoranTanggal, resetSetoranForm, t, showToast])

  const anggotaOptions = useMemo(() => {
    const q = setoranAnggotaSearch.toLowerCase()
    return SIMPANAN_WAJIB_DATA.filter(
      (r) => r.nama.toLowerCase().includes(q) || r.noAnggota.toLowerCase().includes(q)
    )
  }, [setoranAnggotaSearch])

  const selectedAnggotaLabel = useMemo(() => {
    const found = SIMPANAN_WAJIB_DATA.find((r) => r.noAnggota === setoranAnggota)
    return found ? `${found.noAnggota} — ${found.nama}` : ''
  }, [setoranAnggota])

  // ─── Setoran Massal state ───
  const BULAN_OPTIONS = useMemo(() => [
    t('simpanan.massal.bulan.jan'), t('simpanan.massal.bulan.feb'), t('simpanan.massal.bulan.mar'),
    t('simpanan.massal.bulan.apr'), t('simpanan.massal.bulan.mei'), t('simpanan.massal.bulan.jun'),
    t('simpanan.massal.bulan.jul'), t('simpanan.massal.bulan.agu'), t('simpanan.massal.bulan.sep'),
    t('simpanan.massal.bulan.okt'), t('simpanan.massal.bulan.nov'), t('simpanan.massal.bulan.des'),
  ], [t])
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const TAHUN_OPTIONS = useMemo(() => Array.from({ length: 5 }, (_, i) => currentYear - 2 + i), [currentYear])

  const [massalBulan, setMassalBulan] = useState(currentMonth)
  const [massalTahun, setMassalTahun] = useState(currentYear)
  const [massalSelected, setMassalSelected] = useState<Set<string>>(new Set())
  const [massalBulanOpen, setMassalBulanOpen] = useState(false)
  const [massalTahunOpen, setMassalTahunOpen] = useState(false)

  const massalPaymentStatus = useMemo(() => {
    const map: Record<string, boolean> = {}
    SIMPANAN_WAJIB_DATA.forEach((r) => {
      map[r.noAnggota] = r.tunggakanBulan === 0
    })
    return map
  }, [])

  const massalSelectedCount = massalSelected.size
  const massalTotal = useMemo(() => {
    return SIMPANAN_WAJIB_DATA.filter((r) => massalSelected.has(r.noAnggota)).reduce((s, r) => s + r.wajibPerBulan, 0)
  }, [massalSelected])

  const toggleMassalAll = useCallback(() => {
    setMassalSelected((prev) => {
      if (prev.size === SIMPANAN_WAJIB_DATA.length) return new Set()
      return new Set(SIMPANAN_WAJIB_DATA.map((r) => r.noAnggota))
    })
  }, [])

  const toggleMassalRow = useCallback((noAnggota: string) => {
    setMassalSelected((prev) => {
      const next = new Set(prev)
      if (next.has(noAnggota)) next.delete(noAnggota)
      else next.add(noAnggota)
      return next
    })
  }, [])

  const resetMassalForm = useCallback(() => {
    setMassalSelected(new Set())
    setMassalBulan(currentMonth)
    setMassalTahun(currentYear)
    setMassalBulanOpen(false)
    setMassalTahunOpen(false)
  }, [currentMonth, currentYear])

  const handleMassalSubmit = useCallback(() => {
    if (massalSelected.size === 0) {
      showToast('error', t('simpanan.massal.error.pilihAnggota'))
      return
    }
    try {
      // TODO: integrate with API
      setShowSetoranMassal(false)
      resetMassalForm()
      showToast('success', t('simpanan.massal.toast.success', { count: massalSelectedCount }))
    } catch {
      showToast('error', t('simpanan.massal.toast.error'))
    }
  }, [massalSelected, massalSelectedCount, resetMassalForm, showToast, t])

  const summary = useMemo(() => getSimpananWajibSummary(SIMPANAN_WAJIB_DATA), [])

  /* — Filter by search + status — */
  const filtered = useMemo(() => {
    let data = SIMPANAN_WAJIB_DATA
    if (statusFilter === 'lunas') data = data.filter((r) => r.tunggakanBulan === 0)
    else if (statusFilter === 'tunggakan') data = data.filter((r) => r.tunggakanBulan > 0)
    if (search.trim()) {
      const q = search.toLowerCase()
      data = data.filter((r) => r.nama.toLowerCase().includes(q) || r.noAnggota.toLowerCase().includes(q))
    }
    return data
  }, [search, statusFilter])

  /* — Sorting — */
  const sorted = useMemo(() => {
    if (!sortKey) return filtered
    const copy = [...filtered]
    copy.sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      let cmp = 0
      if (typeof av === 'number' && typeof bv === 'number') cmp = av - bv
      else cmp = String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: 'base' })
      return sortDir === 'asc' ? cmp : -cmp
    })
    return copy
  }, [filtered, sortKey, sortDir])

  /* — Pagination — */
  const effectivePageSize = pageSize || sorted.length
  const totalPages = Math.max(1, Math.ceil(sorted.length / effectivePageSize))
  const safePage = Math.min(page, totalPages)
  const paged = pageSize === 0 ? sorted : sorted.slice((safePage - 1) * effectivePageSize, safePage * effectivePageSize)

  const pageButtons = useMemo(() => {
    if (pageSize === 0) return [] as Array<number | '...'>
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
    const items: Array<number | '...'> = []
    const left = Math.max(2, safePage - 1)
    const right = Math.min(totalPages - 1, safePage + 1)
    items.push(1)
    if (left > 2) items.push('...')
    for (let p = left; p <= right; p++) items.push(p)
    if (right < totalPages - 1) items.push('...')
    items.push(totalPages)
    return items
  }, [pageSize, totalPages, safePage])

  /* — Footer totals — */
  const footerSimpPokok = filtered.reduce((s, r) => s + r.simpPokok, 0)
  const footerTotalWajib = filtered.reduce((s, r) => s + r.totalWajib, 0)

  /* — KPI values — */
  const kpiValues: Record<string, string | number> = {
    totalTerkumpul: formatRupiah(summary.totalTerkumpul),
    anggotaLunas: `${summary.anggotaLunas} ${t('simpanan.common.orang')}`,
    jumlahTunggakan: `${summary.jumlahTunggakan} ${t('simpanan.common.anggota')}`,
    totalTunggakan: formatRupiah(summary.totalTunggakan),
  }

  /* — Sort toggle — */
  const toggleSort = useCallback((key: SortKey) => {
    setPage(1)
    setSortKey((prev) => {
      if (prev !== key) { setSortDir('asc'); return key }
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
      return prev
    })
  }, [])

  /* — Export data — */
  const exportHeaders = [
    'No', t('simpanan.table.noAnggota'), t('simpanan.table.nama'),
    t('simpanan.wajib.table.simpPokok'), t('simpanan.wajib.table.wajibPerBulan'),
    t('simpanan.wajib.table.totalWajib'), t('simpanan.wajib.table.tunggakan'),
    t('simpanan.table.status'),
  ]
  const exportRows = sorted.map((r, i) => [
    i + 1, r.noAnggota, r.nama, r.simpPokok, r.wajibPerBulan, r.totalWajib,
    r.tunggakanBulan > 0 ? `${r.tunggakanBulan} bulan` : '-',
    r.tunggakanBulan > 0 ? t('simpanan.status.tunggakan') : t('simpanan.status.lunas'),
  ])

  /* — Filter options — */
  const filterOptions: { key: StatusFilter; label: string }[] = [
    { key: 'semua', label: t('simpanan.filter.semua') },
    { key: 'lunas', label: t('simpanan.status.lunas') },
    { key: 'tunggakan', label: t('simpanan.status.tunggakan') },
  ]

  return (
    <div className="p-1 md:p-2 space-y-2">
      {/* ═══ Header Panel ═══ */}
      <div className="bg-panel border border-stroke rounded-xl p-3 md:p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-font-teks-tebal">
              {t('simpanan.wajib.title')}
            </h1>
            <p className="mt-0.5 text-xs text-font-teks-tipis">
              {t('simpanan.wajib.subtitle')}
            </p>
          </div>
        </div>

        {/* ─ KPI Cards ─ */}
        <div className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {KPI_META.map((m) => {
            const Icon = m.icon
            return (
              <div key={m.key} className="bg-panel border border-stroke rounded-lg p-3">
                <div className="flex items-start justify-between">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full ${m.bg}`}>
                    <span className={m.text}><Icon className="h-5 w-5" /></span>
                  </div>
                </div>
                <div className="mt-2">
                  <div className="text-[11px] text-font-teks-tipis">{t(`simpanan.wajib.kpi.${m.key}`)}</div>
                  <div className="mt-0.5 text-sm font-bold text-font-teks-tebal tabular-nums">
                    {kpiValues[m.key]}
                  </div>
                  <p className="mt-1 text-[10px] text-font-teks-tipis">
                    {t(`simpanan.wajib.kpi.${m.key}.info`)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ═══ Table Panel ═══ */}
      <div className="bg-panel border border-stroke rounded-xl shadow-sm">
        {/* Toolbar */}
        <div className="p-3 md:p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-stroke">
          {/* Buttons */}
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setShowSetoranIndividual(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-kop-sidebar px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 transition"
            >
              <IconPlus className="h-3.5 w-3.5" />
              {t('simpanan.wajib.btn.setoranIndividual')}
            </button>
            <button
              onClick={() => setShowSetoranMassal(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-stroke bg-panel px-3 py-1.5 text-xs font-medium text-font-teks-tebal hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition"
            >
              <IconUsers className="h-3.5 w-3.5" />
              {t('simpanan.wajib.btn.setoranMassal')}
            </button>
            <DownloadDropdown
              filenameBase="simpanan-wajib"
              headers={exportHeaders}
              rows={exportRows}
              disabled={sorted.length === 0}
              buttonClassName="inline-flex items-center gap-1.5 rounded-md border border-stroke bg-panel px-3 py-1.5 text-xs font-medium text-font-teks-tebal hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition"
            />
          </div>

          {/* Search + Filter */}
          <div className="flex items-center gap-1.5">
            <div className="relative w-full sm:w-[220px]">
              <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-font-teks-tipis" />
              <input
                type="text"
                placeholder={t('simpanan.common.searchPlaceholder')}
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                className="h-8 w-full rounded-md border border-stroke bg-panel pl-8 pr-2.5 text-xs shadow-sm placeholder:text-font-teks-tipis focus:outline-none focus:ring-1 focus:ring-kop-sidebar"
              />
            </div>
            {/* Filter dropdown */}
            <div className="relative">
              <button
                onClick={() => setFilterOpen((v) => !v)}
                className={`h-8 inline-flex items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition text-font-teks-standar ${
                  statusFilter !== 'semua'
                    ? 'border-kop-sidebar bg-kop-sidebar/10'
                    : 'border-stroke bg-panel hover:bg-black/[0.03] dark:hover:bg-white/[0.06]'
                }`}
              >
                <IconFilter className="h-3.5 w-3.5" />
                {filterOptions.find((o) => o.key === statusFilter)?.label ?? t('simpanan.filter.label')}
                <IconChevronDown className={`h-3.5 w-3.5 transition-transform ${filterOpen ? 'rotate-180' : ''}`} />
              </button>
              {filterOpen && (
                <div className="absolute right-0 mt-1.5 w-44 rounded-xl border border-stroke bg-panel shadow-xl p-1.5 z-30">
                  {filterOptions.map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => { setStatusFilter(opt.key); setFilterOpen(false); setPage(1) }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between text-font-teks-standar hover:bg-black/[0.04] dark:hover:bg-white/[0.08] ${
                        statusFilter === opt.key ? 'font-semibold' : ''
                      }`}
                    >
                      {opt.label}
                      {statusFilter === opt.key && (
                        <svg className="h-3.5 w-3.5 text-font-teks-standar" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs table-fixed">
            <thead>
              <tr className="border-b border-stroke bg-background/60">
                {SORTABLE_HEADERS.map((h, i) => (
                  <th key={i} className={`px-3 py-2.5 font-semibold text-font-teks-tipis ${h.align} ${h.width}`}>
                    {h.key ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(h.key!)}
                        className="group inline-flex items-center gap-0.5 cursor-pointer hover:text-font-teks-standar transition-colors"
                      >
                        <span>{h.labelKey === 'No' ? 'No' : t(h.labelKey)}</span>
                        <SortArrows active={sortKey === h.key} dir={sortDir} />
                      </button>
                    ) : (
                      <span>{h.labelKey === 'No' ? 'No' : t(h.labelKey)}</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-3 py-8 text-center text-font-teks-tipis">
                    {t('simpanan.common.noData')}
                  </td>
                </tr>
              ) : (
                paged.map((row: SimpananWajibRow, idx: number) => {
                  const isArrears = row.tunggakanBulan > 0
                  return (
                    <tr
                      key={row.id}
                      className={`border-b border-stroke/50 transition-colors ${
                        isArrears
                          ? 'bg-red-50 dark:bg-red-950/30 hover:bg-red-100/80 dark:hover:bg-red-900/30'
                          : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <td className="px-3 py-2.5 text-font-teks-tipis tabular-nums">
                        {(safePage - 1) * effectivePageSize + idx + 1}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-font-teks-tebal">{row.noAnggota}</td>
                      <td className="px-3 py-2.5 text-font-teks-tebal">{row.nama}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-font-teks-tebal">{formatRupiah(row.simpPokok)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-font-teks-tebal">{formatRupiah(row.wajibPerBulan)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-font-teks-tebal">{formatRupiah(row.totalWajib)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {isArrears ? (
                          <span className="text-red-600 dark:text-red-400 font-medium">
                            {row.tunggakanBulan} {t('simpanan.wajib.table.bulan')}
                          </span>
                        ) : (
                          <span className="text-font-teks-tipis">-</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <span
                          className={`inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            isArrears ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'
                          }`}
                        >
                          {isArrears ? t('simpanan.status.tunggakan') : t('simpanan.status.lunas')}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer summary */}
        <div className="px-3 py-2.5 border-t border-stroke bg-background/60 flex flex-wrap gap-4 text-xs font-semibold text-font-teks-tebal">
          <span>{t('simpanan.wajib.footer.totalSimpPokok')}: {formatRupiah(footerSimpPokok)}</span>
          <span>{t('simpanan.wajib.footer.totalSimpWajib')}: {formatRupiah(footerTotalWajib)}</span>
        </div>

        {/* Pagination (DataTable style) */}
        <div className="px-4 py-3 border-t border-stroke bg-panel">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="text-sm text-font-teks-standar whitespace-nowrap">{t('common.rowsPerPage')}</div>
              <div className="relative">
                <select
                  className="h-10 pl-3 pr-9 rounded-lg border border-stroke bg-panel text-sm text-font-teks-standar focus:outline-none appearance-none"
                  value={pageSize}
                  onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}
                >
                  {PAGE_SIZE_OPTIONS.map((n) => (
                    <option key={n} value={n}>{n === 0 ? t('common.all') : n}</option>
                  ))}
                </select>
                <IconChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-70" />
              </div>
            </div>

            <div className="text-sm text-font-teks-standar whitespace-nowrap">
              {pageSize ? t('common.pageOf', { page: safePage, total: totalPages }) : t('common.allRows')}
            </div>

            {pageSize ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={t('common.prev')}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="h-10 w-10 inline-flex items-center justify-center rounded-lg text-font-teks-standar disabled:opacity-40 disabled:cursor-not-allowed hover:bg-black/[0.03] dark:hover:bg-white/[0.08] transition"
                >
                  <IconChevronLeft aria-hidden="true" className="w-[18px] h-[18px] opacity-80" />
                </button>
                <div className="flex items-center gap-1">
                  {pageButtons.map((p, idx) =>
                    p === '...' ? (
                      <span key={`dots-${idx}`} className="h-10 min-w-10 px-3 inline-flex items-center justify-center text-font-teks-tipis">...</span>
                    ) : (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPage(p as number)}
                        className={`h-10 min-w-10 px-3 rounded-lg text-sm font-semibold transition ${
                          p === safePage
                            ? 'bg-kop-sidebar text-white shadow-sm'
                            : 'text-font-teks-tipis hover:bg-black/[0.03] dark:hover:bg-white/[0.08]'
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}
                </div>
                <button
                  type="button"
                  aria-label={t('common.next')}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="h-10 w-10 inline-flex items-center justify-center rounded-lg text-font-teks-standar disabled:opacity-40 disabled:cursor-not-allowed hover:bg-black/[0.03] dark:hover:bg-white/[0.08] transition"
                >
                  <IconChevronRight aria-hidden="true" className="w-[18px] h-[18px] opacity-80" />
                </button>
              </div>
            ) : <div />}
          </div>
        </div>
      </div>

      {/* ═══ Setoran Individu Modal ═══ */}
      <Modal
        open={showSetoranIndividual}
        title={t('simpanan.wajib.setoran.title')}
        onClose={() => { setShowSetoranIndividual(false); resetSetoranForm() }}
        widthClassName="max-w-lg"
        footer={
          <>
            <button
              type="button"
              className="inline-flex items-center justify-center h-9 px-4 py-2 rounded-md border border-stroke bg-panel text-sm font-medium text-font-teks-tebal shadow-sm hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition"
              onClick={() => { setShowSetoranIndividual(false); resetSetoranForm() }}
            >
              {t('simpanan.wajib.setoran.btn.batal')}
            </button>
            <button
              type="button"
              className="inline-flex items-center justify-center h-9 px-4 py-2 rounded-md bg-[#1366D9] text-sm font-medium text-white shadow hover:bg-[#13479B] transition"
              onClick={handleSetoranSubmit}
            >
              {t('simpanan.wajib.setoran.btn.simpan')}
            </button>
          </>
        }
      >
        <p className="text-sm text-font-teks-tipis mb-4">{t('simpanan.wajib.setoran.subtitle')}</p>

        <div className="space-y-4">
          {/* Anggota — combobox-style dropdown */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-font-teks-tebal">
              {t('simpanan.wajib.setoran.label.anggota')} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setSetoranAnggotaOpen((v) => !v)}
                className={`flex h-9 w-full items-center justify-between rounded-md border bg-panel px-3 py-2 text-sm shadow-sm transition focus:outline-none focus:ring-1 focus:ring-kop-sidebar ${
                  setoranError.anggota ? 'border-red-400 focus:ring-red-400' : 'border-stroke'
                }`}
              >
                <span className={selectedAnggotaLabel ? 'text-font-teks-tebal truncate' : 'text-font-teks-tipis'}>
                  {selectedAnggotaLabel || t('simpanan.wajib.setoran.placeholder.anggota')}
                </span>
                <IconChevronDown className={`h-4 w-4 opacity-50 flex-shrink-0 transition-transform ${setoranAnggotaOpen ? 'rotate-180' : ''}`} />
              </button>

              {setoranAnggotaOpen && (
                <div className="absolute left-0 right-0 mt-1 rounded-lg border border-stroke bg-panel shadow-xl z-40 max-h-52 flex flex-col">
                  <div className="p-2 border-b border-stroke">
                    <input
                      type="text"
                      autoFocus
                      placeholder={t('simpanan.common.searchPlaceholder')}
                      value={setoranAnggotaSearch}
                      onChange={(e) => setSetoranAnggotaSearch(e.target.value)}
                      className="h-8 w-full rounded-md border border-stroke bg-panel px-2.5 text-xs shadow-sm placeholder:text-font-teks-tipis focus:outline-none focus:ring-1 focus:ring-kop-sidebar"
                    />
                  </div>
                  <div className="overflow-y-auto flex-1">
                    {anggotaOptions.length === 0 ? (
                      <div className="px-3 py-4 text-center text-xs text-font-teks-tipis">{t('simpanan.common.noData')}</div>
                    ) : (
                      anggotaOptions.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => { setSetoranAnggota(r.noAnggota); setSetoranAnggotaOpen(false); setSetoranAnggotaSearch(''); setSetoranError((e) => { const { anggota, ...rest } = e; return rest }) }}
                          className={`w-full text-left px-3 py-2 text-sm transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.08] flex items-center justify-between ${
                            setoranAnggota === r.noAnggota ? 'font-semibold text-kop-sidebar' : 'text-font-teks-standar'
                          }`}
                        >
                          <span className="truncate">{r.noAnggota} — {r.nama}</span>
                          {setoranAnggota === r.noAnggota && (
                            <svg className="h-3.5 w-3.5 flex-shrink-0 text-kop-sidebar" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            {setoranError.anggota && <p className="text-xs text-red-500">{setoranError.anggota}</p>}
          </div>

          {/* Jumlah */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-font-teks-tebal">
              {t('simpanan.wajib.setoran.label.jumlah')} <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              placeholder={t('simpanan.wajib.setoran.placeholder.jumlah')}
              value={setoranJumlah}
              onChange={(e) => { setSetoranJumlah(e.target.value); setSetoranError((er) => { const { jumlah, ...rest } = er; return rest }) }}
              className={`flex h-9 w-full rounded-md border bg-panel px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-font-teks-tipis focus:outline-none focus:ring-1 focus:ring-kop-sidebar ${
                setoranError.jumlah ? 'border-red-400 focus:ring-red-400' : 'border-stroke'
              }`}
            />
            {setoranJumlah && Number(setoranJumlah) > 0 && (
              <p className="text-sm text-font-teks-tipis">{formatRupiah(Number(setoranJumlah))}</p>
            )}
            {setoranError.jumlah && <p className="text-xs text-red-500">{setoranError.jumlah}</p>}
          </div>

          {/* Tanggal */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-font-teks-tebal">
              {t('simpanan.wajib.setoran.label.tanggal')} <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={setoranTanggal}
              onChange={(e) => { setSetoranTanggal(e.target.value); setSetoranError((er) => { const { tanggal, ...rest } = er; return rest }) }}
              className={`flex h-9 w-full rounded-md border bg-panel px-3 py-1 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-kop-sidebar ${
                setoranError.tanggal ? 'border-red-400 focus:ring-red-400' : 'border-stroke'
              }`}
            />
            {setoranError.tanggal && <p className="text-xs text-red-500">{setoranError.tanggal}</p>}
          </div>

          {/* Keterangan */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-font-teks-tebal">
              {t('simpanan.wajib.setoran.label.keterangan')}
            </label>
            <input
              type="text"
              placeholder={t('simpanan.wajib.setoran.placeholder.keterangan')}
              value={setoranKeterangan}
              onChange={(e) => setSetoranKeterangan(e.target.value)}
              className="flex h-9 w-full rounded-md border border-stroke bg-panel px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-font-teks-tipis focus:outline-none focus:ring-1 focus:ring-kop-sidebar"
            />
          </div>
        </div>
      </Modal>

      {/* ═══ Setoran Massal Modal ═══ */}
      <Modal
        open={showSetoranMassal}
        title={t('simpanan.massal.title')}
        onClose={() => { setShowSetoranMassal(false); resetMassalForm() }}
        widthClassName="max-w-4xl"
        footer={
          <>
            <button
              type="button"
              className="inline-flex items-center justify-center h-9 px-4 py-2 rounded-md border border-stroke bg-panel text-sm font-medium text-font-teks-tebal shadow-sm hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition"
              onClick={() => { setShowSetoranMassal(false); resetMassalForm() }}
            >
              {t('simpanan.wajib.setoran.btn.batal')}
            </button>
            <button
              type="button"
              className={`inline-flex items-center justify-center h-9 px-4 py-2 rounded-md text-sm font-medium text-white shadow transition ${
                massalSelected.size === 0 ? 'bg-[#1366D9]/50 cursor-not-allowed' : 'bg-[#1366D9] hover:bg-[#13479B]'
              }`}
              disabled={massalSelected.size === 0}
              onClick={handleMassalSubmit}
            >
              {t('simpanan.massal.btn.proses')}
            </button>
          </>
        }
      >
        <p className="text-sm text-font-teks-tipis mb-4">{t('simpanan.massal.subtitle')}</p>

        {/* Bulan + Tahun selectors + counter */}
        <div className="flex flex-wrap items-end gap-3 mb-4">
          {/* Bulan dropdown */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-font-teks-tebal">{t('simpanan.massal.label.bulan')}</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => { setMassalBulanOpen((v) => !v); setMassalTahunOpen(false) }}
                className="flex h-9 w-[160px] items-center justify-between rounded-md border border-stroke bg-panel px-3 py-2 text-sm shadow-sm transition focus:outline-none focus:ring-1 focus:ring-kop-sidebar"
              >
                <span className="text-font-teks-tebal">{BULAN_OPTIONS[massalBulan]}</span>
                <IconChevronDown className={`h-4 w-4 opacity-50 flex-shrink-0 transition-transform ${massalBulanOpen ? 'rotate-180' : ''}`} />
              </button>
              {massalBulanOpen && (
                <div className="absolute left-0 mt-1 w-[160px] rounded-lg border border-stroke bg-panel shadow-xl z-40 max-h-52 overflow-y-auto p-1">
                  {BULAN_OPTIONS.map((b, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => { setMassalBulan(i); setMassalBulanOpen(false) }}
                      className={`w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.08] ${
                        massalBulan === i ? 'font-semibold text-kop-sidebar' : 'text-font-teks-standar'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Tahun dropdown */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-font-teks-tebal">{t('simpanan.massal.label.tahun')}</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => { setMassalTahunOpen((v) => !v); setMassalBulanOpen(false) }}
                className="flex h-9 w-[110px] items-center justify-between rounded-md border border-stroke bg-panel px-3 py-2 text-sm shadow-sm transition focus:outline-none focus:ring-1 focus:ring-kop-sidebar"
              >
                <span className="text-font-teks-tebal">{massalTahun}</span>
                <IconChevronDown className={`h-4 w-4 opacity-50 flex-shrink-0 transition-transform ${massalTahunOpen ? 'rotate-180' : ''}`} />
              </button>
              {massalTahunOpen && (
                <div className="absolute left-0 mt-1 w-[110px] rounded-lg border border-stroke bg-panel shadow-xl z-40 p-1">
                  {TAHUN_OPTIONS.map((y) => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => { setMassalTahun(y); setMassalTahunOpen(false) }}
                      className={`w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.08] ${
                        massalTahun === y ? 'font-semibold text-kop-sidebar' : 'text-font-teks-standar'
                      }`}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Selected counter */}
          <div className="text-sm text-font-teks-tipis pb-2">
            {t('simpanan.massal.selected', { count: massalSelectedCount })}
          </div>
        </div>

        {/* Table */}
        <div className="rounded-lg border border-stroke overflow-hidden">
          <div className="max-h-[40vh] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 z-10">
                <tr className="border-b border-stroke bg-panel">
                  <th className="w-[50px] px-2 py-2.5 text-left">
                    <button
                      type="button"
                      onClick={toggleMassalAll}
                      className={`h-4 w-4 rounded-[3px] border shadow-sm flex items-center justify-center transition ${
                        massalSelected.size === SIMPANAN_WAJIB_DATA.length
                          ? 'bg-kop-sidebar border-kop-sidebar text-white'
                          : massalSelected.size > 0
                            ? 'bg-kop-sidebar/30 border-kop-sidebar text-white'
                            : 'border-stroke bg-panel'
                      }`}
                    >
                      {massalSelected.size > 0 && (
                        <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                          {massalSelected.size === SIMPANAN_WAJIB_DATA.length
                            ? <path d="M20 6 9 17l-5-5" />
                            : <path d="M5 12h14" />
                          }
                        </svg>
                      )}
                    </button>
                  </th>
                  <th className="px-2 py-2.5 text-left font-medium text-font-teks-tipis">{t('simpanan.table.noAnggota')}</th>
                  <th className="px-2 py-2.5 text-left font-medium text-font-teks-tipis">{t('simpanan.table.nama')}</th>
                  <th className="px-2 py-2.5 text-right font-medium text-font-teks-tipis">{t('simpanan.wajib.setoran.label.jumlah')}</th>
                  <th className="px-2 py-2.5 text-center font-medium text-font-teks-tipis">{t('simpanan.massal.table.statusBulan')}</th>
                </tr>
              </thead>
              <tbody>
                {SIMPANAN_WAJIB_DATA.map((row) => {
                  const paid = massalPaymentStatus[row.noAnggota]
                  const checked = massalSelected.has(row.noAnggota)
                  return (
                    <tr
                      key={row.id}
                      onClick={() => toggleMassalRow(row.noAnggota)}
                      className={`border-b border-stroke/50 transition-colors cursor-pointer ${
                        checked ? 'bg-kop-sidebar/5 dark:bg-kop-sidebar/10' : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <td className="px-2 py-2">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); toggleMassalRow(row.noAnggota) }}
                          className={`h-4 w-4 rounded-[3px] border shadow-sm flex items-center justify-center transition ${
                            checked ? 'bg-kop-sidebar border-kop-sidebar text-white' : 'border-stroke bg-panel'
                          }`}
                        >
                          {checked && (
                            <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                          )}
                        </button>
                      </td>
                      <td className="px-2 py-2 text-sm text-font-teks-tebal">{row.noAnggota}</td>
                      <td className="px-2 py-2 text-font-teks-tebal">{row.nama}</td>
                      <td className="px-2 py-2 text-right tabular-nums text-font-teks-tebal">{formatRupiah(row.wajibPerBulan)}</td>
                      <td className="px-2 py-2 text-center">
                        <span className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold text-white ${
                          paid ? 'bg-emerald-500' : 'bg-red-500'
                        }`}>
                          {paid ? t('simpanan.massal.status.sudah') : t('simpanan.massal.status.belum')}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer summary inside modal body */}
        <div className="flex items-center justify-between border-t border-stroke pt-3 mt-3">
          <div className="text-base font-semibold text-font-teks-tebal">
            Total: {formatRupiah(massalTotal)}
          </div>
          <div className="text-sm text-font-teks-tipis">
            {t('simpanan.massal.footer', { selected: massalSelectedCount, total: SIMPANAN_WAJIB_DATA.length })}
          </div>
        </div>
      </Modal>

      {/* ═══ Toast Notification ═══ */}
      {toast && typeof document !== 'undefined' && createPortal(
        <div className="fixed top-5 right-5 z-[9999] animate-toast-in">
          <div className={`flex items-center gap-3 rounded-lg border bg-white px-4 py-3 shadow-lg min-w-[300px] max-w-[420px] ${
            toast.type === 'success' ? 'border-emerald-200' : 'border-red-200'
          }`}>
            {toast.type === 'success' ? (
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100">
                <svg className="h-4 w-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
              </div>
            ) : (
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-red-100">
                <svg className="h-4 w-4 text-red-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-semibold ${
                toast.type === 'success' ? 'text-emerald-800' : 'text-red-800'
              }`}>
                {toast.type === 'success' ? t('simpanan.wajib.setoran.toast.successTitle') : t('simpanan.wajib.setoran.toast.errorTitle')}
              </p>
              <p className="text-xs text-gray-600 mt-0.5">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => { setToast(null); if (toastTimer.current) clearTimeout(toastTimer.current) }}
              className="flex-shrink-0 rounded p-1 text-gray-400 hover:text-gray-600 transition"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
