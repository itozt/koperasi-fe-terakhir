'use client'

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { IconChevronDown, IconChevronLeft, IconChevronRight } from '@/components/icons'
import DownloadDropdown from '@/components/kop-ui/DownloadDropdown'
import Modal from '@/components/kop-ui/Modal'
import {
  SIMPANAN_SUKARELA_DATA,
  getSimpananSukarelaSummary,
  formatRupiah,
  type SimpananSukarelaRow,
} from '../shared/simpananData'

/* ──────────────────────────────────────────── */
/*  KPI card icon SVGs (inline, small)         */
/* ──────────────────────────────────────────── */

const IconWallet = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
  </svg>
)
const IconArrowUpCircle = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" /><path d="m16 12-4-4-4 4" /><path d="M12 16V8" />
  </svg>
)
const IconArrowDownCircle = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" /><path d="m8 12 4 4 4-4" /><path d="M12 8v8" />
  </svg>
)
const IconUsersRound = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M18 21a8 8 0 0 0-16 0" /><circle cx="10" cy="8" r="5" /><path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" />
  </svg>
)

/* ──────────────────────────────────────────── */
/*  Button / UI icon SVGs                      */
/* ──────────────────────────────────────────── */

const IconPlus = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M5 12h14" /><path d="M12 5v14" />
  </svg>
)
const IconMinus = ({ className = '' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M5 12h14" />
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
  { key: 'totalSaldo', icon: IconWallet, bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-600' },
  { key: 'setorBulanIni', icon: IconArrowUpCircle, bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600' },
  { key: 'tarikBulanIni', icon: IconArrowDownCircle, bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-600' },
  { key: 'anggotaAktif', icon: IconUsersRound, bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600' },
] as const

/* ──────────────────────────────────────────── */
/*  Table columns definition for sorting       */
/* ──────────────────────────────────────────── */

type SortKey = 'noAnggota' | 'nama' | 'saldo' | 'totalSetor' | 'totalTarik' | 'transaksiTerakhir'

const SORTABLE_HEADERS: { key: SortKey | null; labelKey: string; align: string; width: string }[] = [
  { key: null, labelKey: 'No', align: 'text-left', width: 'w-[50px]' },
  { key: 'noAnggota', labelKey: 'simpanan.table.noAnggota', align: 'text-left', width: 'w-[13%]' },
  { key: 'nama', labelKey: 'simpanan.table.nama', align: 'text-left', width: 'w-[22%]' },
  { key: 'saldo', labelKey: 'simpanan.sukarela.table.saldo', align: 'text-right', width: 'w-[15%]' },
  { key: 'totalSetor', labelKey: 'simpanan.sukarela.table.totalSetor', align: 'text-right', width: 'w-[15%]' },
  { key: 'totalTarik', labelKey: 'simpanan.sukarela.table.totalTarik', align: 'text-right', width: 'w-[15%]' },
  { key: 'transaksiTerakhir', labelKey: 'simpanan.sukarela.table.transaksiTerakhir', align: 'text-left', width: 'w-[16%]' },
]

/* ──────────────────────────────────────────── */
/*  Filter options                             */
/* ──────────────────────────────────────────── */

type TimeFilter = 'semua' | 'hari-ini' | 'minggu-ini' | 'bulan-ini'

/* ──────────────────────────────────────────── */
/*  Page                                       */
/* ──────────────────────────────────────────── */

const PAGE_SIZE_OPTIONS = [10, 20, 50, 0]

export default function VoluntarySavingPage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('semua')
  const [filterOpen, setFilterOpen] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey | null>('noAnggota')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  // Popup states
  const [showSetoran, setShowSetoran] = useState(false)
  const [showPenarikan, setShowPenarikan] = useState(false)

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

  // Setoran form state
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
    if (!setoranAnggota) errors.anggota = t('simpanan.sukarela.setoran.error.anggota')
    if (!setoranJumlah || Number(setoranJumlah) <= 0) errors.jumlah = t('simpanan.sukarela.setoran.error.jumlah')
    if (!setoranTanggal) errors.tanggal = t('simpanan.sukarela.setoran.error.tanggal')
    if (Object.keys(errors).length > 0) { setSetoranError(errors); return }
    try {
      // TODO: integrate with API
      setShowSetoran(false)
      resetSetoranForm()
      showToast('success', t('simpanan.sukarela.setoran.toast.success'))
    } catch {
      showToast('error', t('simpanan.sukarela.setoran.toast.error'))
    }
  }, [setoranAnggota, setoranJumlah, setoranTanggal, resetSetoranForm, t, showToast])

  const anggotaOptions = useMemo(() => {
    const q = setoranAnggotaSearch.toLowerCase()
    return SIMPANAN_SUKARELA_DATA.filter(
      (r) => r.nama.toLowerCase().includes(q) || r.noAnggota.toLowerCase().includes(q)
    )
  }, [setoranAnggotaSearch])

  const selectedAnggotaLabel = useMemo(() => {
    const found = SIMPANAN_SUKARELA_DATA.find((r) => r.noAnggota === setoranAnggota)
    return found ? `${found.noAnggota} — ${found.nama}` : ''
  }, [setoranAnggota])

  // Penarikan form state
  const [penarikanAnggota, setPenarikanAnggota] = useState('')
  const [penarikanAnggotaOpen, setPenarikanAnggotaOpen] = useState(false)
  const [penarikanAnggotaSearch, setPenarikanAnggotaSearch] = useState('')
  const [penarikanJumlah, setPenarikanJumlah] = useState('')
  const [penarikanTanggal, setPenarikanTanggal] = useState(() => new Date().toISOString().slice(0, 10))
  const [penarikanKeterangan, setPenarikanKeterangan] = useState('')
  const [penarikanError, setPenarikanError] = useState<Record<string, string>>({})

  const resetPenarikanForm = useCallback(() => {
    setPenarikanAnggota('')
    setPenarikanAnggotaSearch('')
    setPenarikanJumlah('')
    setPenarikanTanggal(new Date().toISOString().slice(0, 10))
    setPenarikanKeterangan('')
    setPenarikanError({})
    setPenarikanAnggotaOpen(false)
  }, [])

  const handlePenarikanSubmit = useCallback(() => {
    const errors: Record<string, string> = {}
    if (!penarikanAnggota) errors.anggota = t('simpanan.sukarela.penarikan.error.anggota')
    if (!penarikanJumlah || Number(penarikanJumlah) <= 0) errors.jumlah = t('simpanan.sukarela.penarikan.error.jumlah')
    if (!penarikanTanggal) errors.tanggal = t('simpanan.sukarela.penarikan.error.tanggal')
    if (Object.keys(errors).length > 0) { setPenarikanError(errors); return }
    try {
      // TODO: integrate with API
      setShowPenarikan(false)
      resetPenarikanForm()
      showToast('success', t('simpanan.sukarela.penarikan.toast.success'))
    } catch {
      showToast('error', t('simpanan.sukarela.penarikan.toast.error'))
    }
  }, [penarikanAnggota, penarikanJumlah, penarikanTanggal, resetPenarikanForm, t, showToast])

  const penarikanAnggotaOptions = useMemo(() => {
    const q = penarikanAnggotaSearch.toLowerCase()
    return SIMPANAN_SUKARELA_DATA.filter(
      (r) => r.nama.toLowerCase().includes(q) || r.noAnggota.toLowerCase().includes(q)
    )
  }, [penarikanAnggotaSearch])

  const selectedPenarikanAnggotaLabel = useMemo(() => {
    const found = SIMPANAN_SUKARELA_DATA.find((r) => r.noAnggota === penarikanAnggota)
    return found ? `${found.noAnggota} — ${found.nama}` : ''
  }, [penarikanAnggota])

  // Get saldo for selected penarikan anggota
  const selectedPenarikanSaldo = useMemo(() => {
    const found = SIMPANAN_SUKARELA_DATA.find((r) => r.noAnggota === penarikanAnggota)
    return found ? found.saldo : 0
  }, [penarikanAnggota])

  const summary = useMemo(() => getSimpananSukarelaSummary(SIMPANAN_SUKARELA_DATA), [])

  /* — Filter by time + search — */
  const filtered = useMemo(() => {
    let data = SIMPANAN_SUKARELA_DATA

    // Time filter (based on transaksiTerakhir string — demo purposes)
    if (timeFilter !== 'semua') {
      if (timeFilter === 'hari-ini') {
        data = data.filter((r) => r.transaksiTerakhir.includes('26 Des'))
      } else if (timeFilter === 'minggu-ini') {
        data = data.filter((r) => {
          const day = parseInt(r.transaksiTerakhir)
          return day >= 20
        })
      } else if (timeFilter === 'bulan-ini') {
        data = data.filter((r) => r.transaksiTerakhir.includes('Des'))
      }
    }

    // Search
    if (search.trim()) {
      const q = search.toLowerCase()
      data = data.filter((r) => r.nama.toLowerCase().includes(q) || r.noAnggota.toLowerCase().includes(q))
    }
    return data
  }, [search, timeFilter])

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

  /* — Page buttons with ellipsis — */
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

  /* — KPI values — */
  const kpiValues: Record<string, string | number> = {
    totalSaldo: formatRupiah(summary.totalSaldo),
    setorBulanIni: formatRupiah(summary.setorBulanIni),
    tarikBulanIni: formatRupiah(summary.tarikBulanIni),
    anggotaAktif: `${summary.anggotaAktif} ${t('simpanan.common.orang')}`,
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
    t('simpanan.sukarela.table.saldo'), t('simpanan.sukarela.table.totalSetor'),
    t('simpanan.sukarela.table.totalTarik'), t('simpanan.sukarela.table.transaksiTerakhir'),
  ]
  const exportRows = sorted.map((r, i) => [
    i + 1, r.noAnggota, r.nama, r.saldo, r.totalSetor, r.totalTarik, r.transaksiTerakhir,
  ])

  /* — Filter options — */
  const filterOptions: { key: TimeFilter; label: string }[] = [
    { key: 'semua', label: t('simpanan.filter.semua') },
    { key: 'hari-ini', label: t('simpanan.filter.hariIni') },
    { key: 'minggu-ini', label: t('simpanan.filter.mingguIni') },
    { key: 'bulan-ini', label: t('simpanan.filter.bulanIni') },
  ]

  return (
    <div className="p-1 md:p-2 space-y-2">
      {/* ═══ Header Panel ═══ */}
      <div className="bg-panel border border-stroke rounded-xl p-3 md:p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-font-teks-tebal">
              {t('simpanan.sukarela.title')}
            </h1>
            <p className="mt-0.5 text-xs text-font-teks-tipis">
              {t('simpanan.sukarela.subtitle')}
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
                  <div className="text-[11px] text-font-teks-tipis">{t(`simpanan.sukarela.kpi.${m.key}`)}</div>
                  <div className="mt-0.5 text-sm font-bold text-font-teks-tebal tabular-nums">
                    {kpiValues[m.key]}
                  </div>
                  <p className="mt-1 text-[10px] text-font-teks-tipis">
                    {t(`simpanan.sukarela.kpi.${m.key}.info`)}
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
              onClick={() => setShowSetoran(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-kop-sidebar px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 transition"
            >
              <IconPlus className="h-3.5 w-3.5" />
              {t('simpanan.sukarela.btn.setoran')}
            </button>
            <button
              onClick={() => setShowPenarikan(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-stroke bg-panel px-3 py-1.5 text-xs font-medium text-font-teks-tebal hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition"
            >
              <IconMinus className="h-3.5 w-3.5" />
              {t('simpanan.sukarela.btn.penarikan')}
            </button>
            <DownloadDropdown
              filenameBase="simpanan-sukarela"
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
                  timeFilter !== 'semua'
                    ? 'border-kop-sidebar bg-kop-sidebar/10'
                    : 'border-stroke bg-panel hover:bg-black/[0.03] dark:hover:bg-white/[0.06]'
                }`}
              >
                <IconFilter className="h-3.5 w-3.5" />
                {filterOptions.find((o) => o.key === timeFilter)?.label ?? t('simpanan.filter.label')}
                <IconChevronDown className={`h-3.5 w-3.5 transition-transform ${filterOpen ? 'rotate-180' : ''}`} />
              </button>
              {filterOpen && (
                <div className="absolute right-0 mt-1.5 w-44 rounded-xl border border-stroke bg-panel shadow-xl p-1.5 z-30">
                  {filterOptions.map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => { setTimeFilter(opt.key); setFilterOpen(false); setPage(1) }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between text-font-teks-standar hover:bg-black/[0.04] dark:hover:bg-white/[0.08] ${
                        timeFilter === opt.key ? 'font-semibold' : ''
                      }`}
                    >
                      {opt.label}
                      {timeFilter === opt.key && (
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
                        <span>{t(h.labelKey)}</span>
                        <SortArrows active={sortKey === h.key} dir={sortDir} />
                      </button>
                    ) : (
                      <span>No</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-8 text-center text-font-teks-tipis">
                    {t('simpanan.common.noData')}
                  </td>
                </tr>
              ) : (
                paged.map((row: SimpananSukarelaRow, idx: number) => (
                  <tr
                    key={row.id}
                    className="border-b border-stroke/50 cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.04] transition-colors"
                  >
                    <td className="px-3 py-2.5 text-font-teks-tipis tabular-nums">
                      {(safePage - 1) * effectivePageSize + idx + 1}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-font-teks-tebal">{row.noAnggota}</td>
                    <td className="px-3 py-2.5 text-font-teks-tebal">{row.nama}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-font-teks-tebal">{formatRupiah(row.saldo)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        +{formatRupiah(row.totalSetor)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      <span className="text-red-600 dark:text-red-400 font-medium">
                        -{formatRupiah(row.totalTarik)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-font-teks-tipis">{row.transaksiTerakhir}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination (DataTable style) */}
        <div className="px-4 py-3 border-t border-stroke bg-panel">
          <div className="flex items-center justify-between gap-4">
            {/* Rows per page */}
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

            {/* Page info */}
            <div className="text-sm text-font-teks-standar whitespace-nowrap">
              {pageSize ? t('common.pageOf', { page: safePage, total: totalPages }) : t('common.allRows')}
            </div>

            {/* Page buttons */}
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

      {/* ═══ Setoran Modal ═══ */}
      <Modal
        open={showSetoran}
        title={t('simpanan.sukarela.setoran.title')}
        onClose={() => { setShowSetoran(false); resetSetoranForm() }}
        widthClassName="max-w-lg"
        footer={
          <>
            <button
              type="button"
              className="inline-flex items-center justify-center h-9 px-4 py-2 rounded-md border border-stroke bg-panel text-sm font-medium text-font-teks-tebal shadow-sm hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition"
              onClick={() => { setShowSetoran(false); resetSetoranForm() }}
            >
              {t('simpanan.sukarela.setoran.btn.batal')}
            </button>
            <button
              type="button"
              className="inline-flex items-center justify-center h-9 px-4 py-2 rounded-md bg-[#1366D9] text-sm font-medium text-white shadow hover:bg-[#13479B] transition"
              onClick={handleSetoranSubmit}
            >
              {t('simpanan.sukarela.setoran.btn.simpan')}
            </button>
          </>
        }
      >
        <p className="text-sm text-font-teks-tipis mb-4">{t('simpanan.sukarela.setoran.subtitle')}</p>

        <div className="space-y-4">
          {/* Anggota — combobox-style dropdown */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-font-teks-tebal">
              {t('simpanan.sukarela.setoran.label.anggota')} <span className="text-red-500">*</span>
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
                  {selectedAnggotaLabel || t('simpanan.sukarela.setoran.placeholder.anggota')}
                </span>
                <IconChevronDown className={`h-4 w-4 opacity-50 flex-shrink-0 transition-transform ${setoranAnggotaOpen ? 'rotate-180' : ''}`} />
              </button>

              {setoranAnggotaOpen && (
                <div className="absolute left-0 right-0 mt-1 rounded-lg border border-stroke bg-panel shadow-xl z-40 max-h-52 flex flex-col">
                  {/* Search inside dropdown */}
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
              {t('simpanan.sukarela.setoran.label.jumlah')} <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              placeholder={t('simpanan.sukarela.setoran.placeholder.jumlah')}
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
              {t('simpanan.sukarela.setoran.label.tanggal')} <span className="text-red-500">*</span>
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
              {t('simpanan.sukarela.setoran.label.keterangan')}
            </label>
            <input
              type="text"
              placeholder={t('simpanan.sukarela.setoran.placeholder.keterangan')}
              value={setoranKeterangan}
              onChange={(e) => setSetoranKeterangan(e.target.value)}
              className="flex h-9 w-full rounded-md border border-stroke bg-panel px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-font-teks-tipis focus:outline-none focus:ring-1 focus:ring-kop-sidebar"
            />
          </div>
        </div>
      </Modal>

      {/* ═══ Penarikan Modal ═══ */}
      <Modal
        open={showPenarikan}
        title={t('simpanan.sukarela.penarikan.title')}
        onClose={() => { setShowPenarikan(false); resetPenarikanForm() }}
        widthClassName="max-w-lg"
        footer={
          <>
            <button
              type="button"
              className="inline-flex items-center justify-center h-9 px-4 py-2 rounded-md border border-stroke bg-panel text-sm font-medium text-font-teks-tebal shadow-sm hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition"
              onClick={() => { setShowPenarikan(false); resetPenarikanForm() }}
            >
              {t('simpanan.sukarela.penarikan.btn.batal')}
            </button>
            <button
              type="button"
              className="inline-flex items-center justify-center h-9 px-4 py-2 rounded-md bg-[#1366D9] text-sm font-medium text-white shadow hover:bg-[#13479B] transition"
              onClick={handlePenarikanSubmit}
            >
              {t('simpanan.sukarela.penarikan.btn.proses')}
            </button>
          </>
        }
      >
        <p className="text-sm text-font-teks-tipis mb-4">{t('simpanan.sukarela.penarikan.subtitle')}</p>

        <div className="space-y-4">
          {/* Anggota — combobox-style dropdown */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-font-teks-tebal">
              {t('simpanan.sukarela.penarikan.label.anggota')} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setPenarikanAnggotaOpen((v) => !v)}
                className={`flex h-9 w-full items-center justify-between rounded-md border bg-panel px-3 py-2 text-sm shadow-sm transition focus:outline-none focus:ring-1 focus:ring-kop-sidebar ${
                  penarikanError.anggota ? 'border-red-400 focus:ring-red-400' : 'border-stroke'
                }`}
              >
                <span className={selectedPenarikanAnggotaLabel ? 'text-font-teks-tebal truncate' : 'text-font-teks-tipis'}>
                  {selectedPenarikanAnggotaLabel || t('simpanan.sukarela.penarikan.placeholder.anggota')}
                </span>
                <IconChevronDown className={`h-4 w-4 opacity-50 flex-shrink-0 transition-transform ${penarikanAnggotaOpen ? 'rotate-180' : ''}`} />
              </button>

              {penarikanAnggotaOpen && (
                <div className="absolute left-0 right-0 mt-1 rounded-lg border border-stroke bg-panel shadow-xl z-40 max-h-52 flex flex-col">
                  {/* Search inside dropdown */}
                  <div className="p-2 border-b border-stroke">
                    <input
                      type="text"
                      autoFocus
                      placeholder={t('simpanan.common.searchPlaceholder')}
                      value={penarikanAnggotaSearch}
                      onChange={(e) => setPenarikanAnggotaSearch(e.target.value)}
                      className="h-8 w-full rounded-md border border-stroke bg-panel px-2.5 text-xs shadow-sm placeholder:text-font-teks-tipis focus:outline-none focus:ring-1 focus:ring-kop-sidebar"
                    />
                  </div>
                  <div className="overflow-y-auto flex-1">
                    {penarikanAnggotaOptions.length === 0 ? (
                      <div className="px-3 py-4 text-center text-xs text-font-teks-tipis">{t('simpanan.common.noData')}</div>
                    ) : (
                      penarikanAnggotaOptions.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => { setPenarikanAnggota(r.noAnggota); setPenarikanAnggotaOpen(false); setPenarikanAnggotaSearch(''); setPenarikanError((e) => { const { anggota, ...rest } = e; return rest }) }}
                          className={`w-full text-left px-3 py-2 text-sm transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.08] flex items-center justify-between ${
                            penarikanAnggota === r.noAnggota ? 'font-semibold text-kop-sidebar' : 'text-font-teks-standar'
                          }`}
                        >
                          <span className="truncate">{r.noAnggota} — {r.nama}</span>
                          {penarikanAnggota === r.noAnggota && (
                            <svg className="h-3.5 w-3.5 flex-shrink-0 text-kop-sidebar" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            {penarikanError.anggota && <p className="text-xs text-red-500">{penarikanError.anggota}</p>}
            {penarikanAnggota && (
              <p className="text-xs text-font-teks-tipis">{t('simpanan.sukarela.penarikan.saldoTersedia')}: {formatRupiah(selectedPenarikanSaldo)}</p>
            )}
          </div>

          {/* Jumlah */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-font-teks-tebal">
              {t('simpanan.sukarela.penarikan.label.jumlah')} <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              placeholder={t('simpanan.sukarela.penarikan.placeholder.jumlah')}
              value={penarikanJumlah}
              onChange={(e) => { setPenarikanJumlah(e.target.value); setPenarikanError((er) => { const { jumlah, ...rest } = er; return rest }) }}
              className={`flex h-9 w-full rounded-md border bg-panel px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-font-teks-tipis focus:outline-none focus:ring-1 focus:ring-kop-sidebar ${
                penarikanError.jumlah ? 'border-red-400 focus:ring-red-400' : 'border-stroke'
              }`}
            />
            {penarikanJumlah && Number(penarikanJumlah) > 0 && (
              <p className="text-sm text-font-teks-tipis">{formatRupiah(Number(penarikanJumlah))}</p>
            )}
            {penarikanError.jumlah && <p className="text-xs text-red-500">{penarikanError.jumlah}</p>}
          </div>

          {/* Tanggal */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-font-teks-tebal">
              {t('simpanan.sukarela.penarikan.label.tanggal')} <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={penarikanTanggal}
              onChange={(e) => { setPenarikanTanggal(e.target.value); setPenarikanError((er) => { const { tanggal, ...rest } = er; return rest }) }}
              className={`flex h-9 w-full rounded-md border bg-panel px-3 py-1 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-kop-sidebar ${
                penarikanError.tanggal ? 'border-red-400 focus:ring-red-400' : 'border-stroke'
              }`}
            />
            {penarikanError.tanggal && <p className="text-xs text-red-500">{penarikanError.tanggal}</p>}
          </div>

          {/* Keterangan */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-font-teks-tebal">
              {t('simpanan.sukarela.penarikan.label.keterangan')}
            </label>
            <input
              type="text"
              placeholder={t('simpanan.sukarela.penarikan.placeholder.keterangan')}
              value={penarikanKeterangan}
              onChange={(e) => setPenarikanKeterangan(e.target.value)}
              className="flex h-9 w-full rounded-md border border-stroke bg-panel px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-font-teks-tipis focus:outline-none focus:ring-1 focus:ring-kop-sidebar"
            />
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
                {toast.type === 'success' ? t('simpanan.common.toast.successTitle') : t('simpanan.common.toast.errorTitle')}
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
