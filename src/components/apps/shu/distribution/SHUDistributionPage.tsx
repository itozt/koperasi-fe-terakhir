'use client'

import React from 'react'
import { useTranslation } from 'react-i18next'

import DataTable, { type TableColumn } from '@/components/kop-ui/DataTable'
import { useShuContext } from '../shared/ShuContext'
import { ShuPageSkeleton, ShuErrorBanner } from '../shared/ShuLoadingStates'
import { IconDownload, IconChevronDown } from '@/components/icons'
import { formatCurrencyIDR } from '../shared/shuHelpers'
import {
  exportDistributions,
  type ShuMemberDistributionRow,
} from '../shared/shuService'

function statusBadge(t: (k: string, p?: any) => string, status: ShuMemberDistributionRow['status']) {
  const base = 'inline-flex items-center justify-center px-2.5 py-0.5 rounded-md text-xs font-semibold'
  if (status === 'paid') return <span className={`${base} bg-emerald-500 text-white`}>{t('shu.distribution.status.paid')}</span>
  if (status === 'partial') return <span className={`${base} bg-yellow-500 text-white`}>{t('shu.distribution.status.partial')}</span>
  return <span className={`${base} bg-rose-500 text-white`}>{t('shu.distribution.status.unpaid')}</span>
}

export default function SHUDistributionPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const {
    year, setYear, fiscalYears,
    memberDistributions: distSlice,
    processDistribution,
    refetchSlice,
  } = useShuContext()
  const [showDownload, setShowDownload] = React.useState(false)
  const [actionLoading, setActionLoading] = React.useState(false)

  const allRows = distSlice.data
  const [query, setQuery] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState('')

  const filtered = React.useMemo(() => {
    let result = allRows ?? []
    if (statusFilter) {
      result = result.filter((r) => r.status === statusFilter)
    }
    const q = query.trim().toLowerCase()
    if (q) {
      result = result.filter((r) => r.memberNo.toLowerCase().includes(q) || r.name.toLowerCase().includes(q))
    }
    return result
  }, [allRows, query, statusFilter])

  const totalMembers = filtered.length
  const totalDistributed = filtered.reduce((acc, r) => acc + r.totalShu, 0)
  const totalPaid = filtered.filter((r) => r.status === 'paid').reduce((acc, r) => acc + r.totalShu, 0)
  const totalUnpaid = filtered.filter((r) => r.status !== 'paid').reduce((acc, r) => acc + r.totalShu, 0)

  const columns: Array<TableColumn<ShuMemberDistributionRow & { no: number }>> = React.useMemo(
    () => [
      { key: 'no', label: 'No', render: (r) => <span className="text-sm">{r.no}</span>, className: 'text-center w-[40px]' },
      { key: 'memberNo', label: t('shu.distribution.table.memberNo'), render: (r) => <span className="text-sm">{r.memberNo}</span> },
      { key: 'name', label: t('shu.distribution.table.name'), render: (r) => <span className="text-sm">{r.name}</span> },
      { key: 'simpPokok', label: t('shu.distribution.table.simpPokok'), render: (r) => <span className="tabular-nums text-sm">{formatCurrencyIDR(lang, r.simpPokok)}</span>, className: 'text-right' },
      { key: 'simpWajib', label: t('shu.distribution.table.simpWajib'), render: (r) => <span className="tabular-nums text-sm">{formatCurrencyIDR(lang, r.simpWajib)}</span>, className: 'text-right' },
      { key: 'simpSukarela', label: t('shu.distribution.table.simpSukarela'), render: (r) => <span className="tabular-nums text-sm">{formatCurrencyIDR(lang, r.simpSukarela)}</span>, className: 'text-right' },
      { key: 'totalSimpanan', label: t('shu.distribution.table.totalSavings'), render: (r) => <span className="tabular-nums text-sm font-semibold">{formatCurrencyIDR(lang, r.totalSimpanan)}</span>, className: 'text-right' },
      { key: 'totalPinjaman', label: t('shu.distribution.table.totalLoans'), render: (r) => <span className="tabular-nums text-sm">{formatCurrencyIDR(lang, r.totalPinjaman)}</span>, className: 'text-right' },
      { key: 'jma', label: t('shu.distribution.table.jma'), render: (r) => <span className="tabular-nums text-sm">{formatCurrencyIDR(lang, r.jma)}</span>, className: 'text-right' },
      { key: 'jua', label: t('shu.distribution.table.jua'), render: (r) => <span className="tabular-nums text-sm">{formatCurrencyIDR(lang, r.jua)}</span>, className: 'text-right' },
      { key: 'totalShu', label: t('shu.distribution.table.totalShu'), render: (r) => <span className="tabular-nums text-sm font-semibold">{formatCurrencyIDR(lang, r.totalShu)}</span>, className: 'text-right' },
      { key: 'status', label: t('shu.distribution.table.status'), render: (r) => statusBadge(t, r.status) },
    ],
    [t, lang],
  )

  const visibleKeys = ['no', 'memberNo', 'name', 'simpPokok', 'simpWajib', 'simpSukarela', 'totalSimpanan', 'totalPinjaman', 'jma', 'jua', 'totalShu', 'status']

  const rowsWithNo = React.useMemo(() => filtered.map((r, idx) => ({ ...r, no: idx + 1 })), [filtered])

  if (distSlice.loading && !allRows) return <ShuPageSkeleton />
  if (distSlice.error) return <div className="p-2"><ShuErrorBanner message={distSlice.error} onRetry={() => refetchSlice('memberDistributions')} /></div>

  return (
    <div className="p-1 md:p-2 space-y-2">
      {/* ===== Header Panel ===== */}
      <div className="bg-panel border border-stroke rounded-xl p-3 md:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-font-teks-tebal">{t('shu.distribution.title')}</h1>
            <div className="mt-0.5 text-xs text-font-teks-tipis">{t('shu.distribution.subtitle')}</div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-font-teks-tebal">{t('shu.common.fiscalYear')}</span>
              <select
                className="h-8 w-[90px] rounded-md border border-stroke bg-panel px-2 py-1.5 text-xs font-medium text-font-teks-tebal shadow-sm"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              >
                {fiscalYears.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            {/* Unduh Data dropdown */}
            <div className="relative">
              <button
                type="button"
                className="kop-btn kop-btn-ghost inline-flex items-center gap-1.5 text-xs h-8 px-3"
                onClick={() => setShowDownload(!showDownload)}
              >
                <IconDownload className="h-3.5 w-3.5" />
                {t('shu.actions.downloadData')}
                <IconChevronDown className="h-3 w-3" />
              </button>
              {showDownload && (
                <div className="absolute right-0 top-full mt-1 w-36 bg-panel border border-stroke rounded-lg shadow-lg p-1 z-20 animate-scale-in">
                  <button type="button" className="w-full px-3 py-1.5 text-left text-xs text-font-teks-tebal hover:bg-background rounded-md transition-all duration-150 hover:pl-4" onClick={async () => { setShowDownload(false); await exportDistributions(year, 'pdf') }}>
                    PDF
                  </button>
                  <button type="button" className="w-full px-3 py-1.5 text-left text-xs text-font-teks-tebal hover:bg-background rounded-md transition-all duration-150 hover:pl-4" onClick={async () => { setShowDownload(false); await exportDistributions(year, 'xlsx') }}>
                    Excel
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              className={`kop-btn kop-btn-primary text-xs h-8 px-3 ${actionLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={actionLoading}
              onClick={async () => {
                setActionLoading(true)
                try { await processDistribution() } finally { setActionLoading(false) }
              }}
            >{actionLoading ? 'Memproses...' : t('shu.actions.processDistribution')}</button>
          </div>
        </div>
      </div>

      {/* Formula cards */}
      <div className="bg-panel border border-stroke rounded-xl shadow-sm">
        <div className="p-3 md:p-4">
          <h2 className="text-sm font-semibold tracking-tight text-font-teks-tebal">{t('shu.distribution.formula.title')}</h2>
        </div>
        <div className="px-3 pb-3 md:px-4 md:pb-4 space-y-1.5">
          <div className="rounded-md bg-background p-2.5 text-xs text-font-teks-tebal">
            {t('shu.distribution.formula.jmaTitle')}: {t('shu.distribution.formula.jma')}
          </div>
          <div className="rounded-md bg-background p-2.5 text-xs text-font-teks-tebal">
            {t('shu.distribution.formula.juaTitle')}: {t('shu.distribution.formula.jua')}
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="bg-panel border border-stroke rounded-lg shadow-sm p-3">
          <div className="text-xs text-font-teks-tipis">{t('shu.distribution.metrics.totalMembers')}</div>
          <div className="mt-0.5 text-lg font-bold text-font-teks-tebal tabular-nums">{totalMembers}</div>
        </div>
        <div className="bg-panel border border-stroke rounded-lg shadow-sm p-3">
          <div className="text-xs text-font-teks-tipis">{t('shu.distribution.metrics.totalDistributed')}</div>
          <div className="mt-0.5 text-lg font-bold text-font-teks-tebal tabular-nums">{formatCurrencyIDR(lang, totalDistributed)}</div>
        </div>
        <div className="bg-panel border border-stroke rounded-lg shadow-sm p-3">
          <div className="text-xs text-font-teks-tipis">{t('shu.distribution.metrics.paid')}</div>
          <div className="mt-0.5 text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{formatCurrencyIDR(lang, totalPaid)}</div>
        </div>
        <div className="bg-panel border border-stroke rounded-lg shadow-sm p-3">
          <div className="text-xs text-font-teks-tipis">{t('shu.distribution.metrics.unpaid')}</div>
          <div className="mt-0.5 text-lg font-bold text-rose-600 dark:text-rose-400 tabular-nums">{formatCurrencyIDR(lang, totalUnpaid)}</div>
        </div>
      </div>

      {/* Distribution table */}
      <div className="bg-panel border border-stroke rounded-xl shadow-sm">
        <div className="p-3 md:p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-sm font-semibold leading-none tracking-tight text-font-teks-tebal">{t('shu.distribution.table.title')}</h2>
            <div className="flex items-center gap-2 flex-wrap">
              <input
                className="h-8 max-w-sm rounded-md border border-stroke bg-panel px-2.5 py-1 text-xs shadow-sm
                           focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder={t('shu.common.searchPlaceholder')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <select
                className="h-8 w-[180px] rounded-md border border-stroke bg-panel px-2.5 py-1.5 text-xs shadow-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">{t('common.all')}</option>
                <option value="paid">{t('shu.distribution.status.paid')}</option>
                <option value="partial">{t('shu.distribution.status.partial')}</option>
                <option value="unpaid">{t('shu.distribution.status.unpaid')}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="px-3 pb-3 md:px-4 md:pb-4">
          <DataTable
            columns={columns}
            visibleKeys={visibleKeys}
            rows={rowsWithNo}
            getRowId={(r) => r.id}
            pageSize={10}
            sortable
            defaultSortKey="memberNo"
          />
        </div>
      </div>
    </div>
  )
}
