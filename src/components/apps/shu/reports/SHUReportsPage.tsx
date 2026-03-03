'use client'

import React from 'react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'

import { useShuContext } from '../shared/ShuContext'
import { ShuPageSkeleton, ShuErrorBanner } from '../shared/ShuLoadingStates'
import { IconFileExport, IconDownload, IconPrinter } from '@/components/icons'
import { formatCurrencyIDR, terbilang } from '../shared/shuHelpers'
import {
  exportReport,
  exportMemberSlip,
} from '../shared/shuService'

/* ---- helpers ---- */

type TabKey = 'calculation' | 'distribution' | 'allocation' | 'slip' | 'comparison'

/* ---- allocation colour map ---- */
const ALLOC_CLR: Record<string, string> = {
  'dana-cadangan': 'bg-blue-500',
  'jasa-modal': 'bg-green-500',
  'jasa-usaha': 'bg-emerald-500',
  'dana-pengurus': 'bg-orange-500',
  'dana-karyawan': 'bg-yellow-500',
  'dana-pendidikan': 'bg-purple-500',
  'dana-sosial': 'bg-pink-500',
  'dana-pembangunan': 'bg-red-500',
}

/* ================================================================ */
export default function SHUReportsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const {
    year, setYear, fiscalYears,
    incomeStatement: stmtSlice,
    allocationConfig: allocSlice,
    memberDistributions: distSlice,
    comparison: cmpSlice,
    shuNeto,
    refetchSlice,
  } = useShuContext()
  const [tab, setTab] = React.useState<TabKey>('calculation')
  const [selectedMemberId, setSelectedMemberId] = React.useState('A-001')
  const [exporting, setExporting] = React.useState(false)

  /* -- data from context -- */
  const rows = stmtSlice.data
  const incRows = (rows ?? []).filter((r) => r.labelKey.startsWith('shu.statement.income.') && r.kind !== 'section')
  const expRows = (rows ?? []).filter((r) => r.labelKey.startsWith('shu.statement.expense.') && r.kind !== 'section')
  const shuBruto = (rows ?? []).find((r) => r.labelKey === 'shu.statement.shuBruto')?.amount ?? 0
  const tax = (rows ?? []).find((r) => r.labelKey === 'shu.statement.taxCorporate')?.amount ?? 0

  const allocRows = allocSlice.data
  const allocAmts = React.useMemo(
    () => (allocRows ?? []).map((r) => Math.round((shuNeto * r.percent) / 100)),
    [allocRows, shuNeto],
  )

  const members = distSlice.data
  const selMember = (members ?? []).find((m) => m.memberNo === selectedMemberId) ?? (members ?? [])[0]

  const cmpRows = cmpSlice.data?.rows ?? []
  const cmpYears = cmpSlice.data?.years ?? [year - 3, year - 2, year - 1, year]

  const tabDefs: { key: TabKey; label: string }[] = [
    { key: 'calculation', label: t('shu.report.tabs.calculation') },
    { key: 'distribution', label: t('shu.report.tabs.distribution') },
    { key: 'allocation', label: t('shu.report.tabs.allocation') },
    { key: 'slip', label: t('shu.report.tabs.slip') },
    { key: 'comparison', label: t('shu.report.tabs.comparison') },
  ]

  /* -- export handler -- */
  const handleExport = async (type: 'calculation' | 'distribution' | 'allocation' | 'comparison', format: 'pdf' | 'xlsx') => {
    setExporting(true)
    try { await exportReport(type, year, format) } finally { setExporting(false) }
  }

  const handlePrintSlip = async () => {
    if (!selMember) return
    setExporting(true)
    try { await exportMemberSlip(selMember.memberNo, year) } finally { setExporting(false) }
  }

  if (stmtSlice.loading && !rows) return <ShuPageSkeleton />
  if (stmtSlice.error) return <div className="p-2"><ShuErrorBanner message={stmtSlice.error} onRetry={() => refetchSlice('incomeStatement')} /></div>

  /* ================================================== */
  return (
    <div className="p-1 md:p-2 space-y-2">
      {/* ===== Header Panel ===== */}
      <div className="bg-panel border border-stroke rounded-xl p-3 md:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-font-teks-tebal">{t('shu.report.title')}</h1>
            <p className="mt-0.5 text-xs text-font-teks-tipis">{t('shu.report.subtitle')}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-font-teks-tipis">{t('shu.common.fiscalYear')}</span>
            <select
              className="h-8 w-[100px] rounded-md border border-stroke bg-panel px-2.5 py-1.5 text-xs font-medium text-font-teks-tebal shadow-sm"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {fiscalYears.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ===== Report Panel ===== */}
      <div className="bg-panel border border-stroke rounded-xl shadow-sm">
        <div className="p-3 md:p-4">
          <h2 className="text-sm font-semibold leading-none tracking-tight text-font-teks-tebal">{t('shu.report.panelTitle')}</h2>

          {/* Tab bar */}
          <div className="mt-3 h-9 rounded-lg bg-background p-1 grid grid-cols-5 gap-0.5">
            {tabDefs.map((x) => (
              <button
                key={x.key}
                type="button"
                onClick={() => setTab(x.key)}
                className={
                  'rounded-md px-1.5 py-1 text-[11px] md:text-xs font-medium whitespace-nowrap transition-all truncate ' +
                  (x.key === tab ? 'bg-panel text-font-teks-tebal shadow-sm' : 'text-font-teks-tipis hover:text-font-teks-tebal')
                }
              >
                {x.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div className="px-3 pb-3 md:px-4 md:pb-4">
          {/* ======= TAB 1 -- Laporan Perhitungan ======= */}
          {tab === 'calculation' && (
            <div className="rounded-xl border border-stroke bg-panel shadow-sm">
              {/* report header */}
              <div className="p-6 text-center border-b border-stroke">
                <div className="text-[10px] text-font-teks-tipis uppercase tracking-[.25em]">{t('shu.report.tabs.calculation')}</div>
                <div className="mt-1 text-lg font-bold text-font-teks-tebal">{t('shu.report.reportName', { year })}</div>
                <div className="mt-0.5 text-base font-semibold text-font-teks-tipis">{t('shu.report.kopiFullName')}</div>
                <div className="text-xs text-font-teks-tipis">{t('shu.report.badanHukum')}</div>
              </div>

              {/* body */}
              <div className="p-4 md:p-6">
                {/* PENDAPATAN */}
                <h3 className="font-semibold text-font-teks-tebal mb-2">{t('shu.statement.incomeSection')}</h3>
                <table className="w-full text-sm mb-1">
                  <tbody>
                    {incRows.map((r, i) => (
                      <tr key={i} className="border-b border-stroke/50">
                        <td className="py-2 pl-8 text-font-teks-tebal">{t(r.labelKey)}</td>
                        <td className="py-2 pr-4 text-right tabular-nums text-font-teks-tebal">{formatCurrencyIDR(lang, r.amount)}</td>
                      </tr>
                    ))}
                    <tr className="border-t-2 font-semibold bg-background/60">
                      <td className="py-2 pl-4 text-font-teks-tebal">{t('shu.statement.income.total')}</td>
                      <td className="py-2 pr-4 text-right tabular-nums text-font-teks-tebal">
                        {formatCurrencyIDR(lang, incRows.reduce((s, r) => s + r.amount, 0))}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* BEBAN */}
                <h3 className="font-semibold text-font-teks-tebal mb-2 mt-6">{t('shu.statement.expenseSection')}</h3>
                <table className="w-full text-sm mb-1">
                  <tbody>
                    {expRows.map((r, i) => (
                      <tr key={i} className="border-b border-stroke/50">
                        <td className="py-2 pl-8 text-font-teks-tebal">{t(r.labelKey)}</td>
                        <td className="py-2 pr-4 text-right tabular-nums text-font-teks-tebal">{formatCurrencyIDR(lang, r.amount)}</td>
                      </tr>
                    ))}
                    <tr className="border-t-2 font-semibold bg-background/60">
                      <td className="py-2 pl-4 text-font-teks-tebal">{t('shu.statement.expense.total')}</td>
                      <td className="py-2 pr-4 text-right tabular-nums text-font-teks-tebal">
                        {formatCurrencyIDR(lang, expRows.reduce((s, r) => s + r.amount, 0))}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Summary */}
                <div className="border-t-2 border-stroke pt-4 mt-4 space-y-2">
                  <div className="flex justify-between px-4">
                    <span className="font-semibold text-font-teks-tebal">{t('shu.statement.shuBruto')}</span>
                    <span className="font-semibold tabular-nums text-font-teks-tebal">{formatCurrencyIDR(lang, shuBruto)}</span>
                  </div>
                  <div className="flex justify-between px-4">
                    <span className="text-font-teks-tebal">{t('shu.statement.taxCorporate')}</span>
                    <span className="tabular-nums text-font-teks-tebal">{formatCurrencyIDR(lang, tax)}</span>
                  </div>
                  <div className="flex justify-between px-4 py-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                    <span className="font-bold text-orange-700 dark:text-orange-300">{t('shu.statement.shuNeto')}</span>
                    <span className="font-bold tabular-nums text-orange-700 dark:text-orange-300">{formatCurrencyIDR(lang, shuNeto)}</span>
                  </div>
                </div>

                {/* Export */}
                <div className="flex gap-3 mt-6 pt-4 border-t border-stroke">
                  <button type="button" className={`kop-btn kop-btn-ghost inline-flex items-center gap-1.5 text-xs h-8 px-3 ${exporting ? 'opacity-50' : ''}`} disabled={exporting} onClick={() => handleExport('calculation', 'pdf')}>
                    <IconFileExport className="h-3.5 w-3.5" /> {t('shu.actions.exportPdf')}
                  </button>
                  <button type="button" className={`kop-btn kop-btn-ghost inline-flex items-center gap-1.5 text-xs h-8 px-3 ${exporting ? 'opacity-50' : ''}`} disabled={exporting} onClick={() => handleExport('calculation', 'xlsx')}>
                    <IconDownload className="h-3.5 w-3.5" /> {t('shu.actions.exportExcel')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ======= TAB 2 -- Distribusi Anggota ======= */}
          {tab === 'distribution' && (
            <div className="rounded-xl border border-stroke bg-panel shadow-sm">
              <div className="p-6 border-b border-stroke">
                <h3 className="font-semibold leading-none tracking-tight text-font-teks-tebal">{t('shu.report.dist.title', { year })}</h3>
                <p className="mt-1.5 text-sm text-font-teks-tipis">{t('shu.report.dist.subtitle')}</p>
              </div>
              <div className="p-4 md:p-6 pt-0 md:pt-0 overflow-x-auto">
                <table className="w-full text-sm mt-4">
                  <thead>
                    <tr className="border-b border-stroke">
                      <th className="h-10 px-2 text-left text-xs font-medium text-font-teks-tipis">{t('shu.report.dist.noAnggota')}</th>
                      <th className="h-10 px-2 text-left text-xs font-medium text-font-teks-tipis">{t('shu.report.dist.nama')}</th>
                      <th className="h-10 px-2 text-right text-xs font-medium text-font-teks-tipis">{t('shu.report.dist.totalSimpanan')}</th>
                      <th className="h-10 px-2 text-right text-xs font-medium text-font-teks-tipis">{t('shu.report.dist.totalPinjaman')}</th>
                      <th className="h-10 px-2 text-right text-xs font-medium text-font-teks-tipis">JMA</th>
                      <th className="h-10 px-2 text-right text-xs font-medium text-font-teks-tipis">JUA</th>
                      <th className="h-10 px-2 text-right text-xs font-medium text-font-teks-tipis">{t('shu.report.dist.totalShu')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(members ?? []).slice(0, 5).map((m) => (
                      <tr key={m.id} className="border-b border-stroke/50 hover:bg-background/50">
                        <td className="p-2 tabular-nums text-font-teks-tebal">{m.memberNo}</td>
                        <td className="p-2 text-font-teks-tebal">{m.name}</td>
                        <td className="p-2 text-right tabular-nums text-font-teks-tebal">{formatCurrencyIDR(lang, m.totalSimpanan)}</td>
                        <td className="p-2 text-right tabular-nums text-font-teks-tebal">{formatCurrencyIDR(lang, m.totalPinjaman)}</td>
                        <td className="p-2 text-right tabular-nums text-font-teks-tebal">{formatCurrencyIDR(lang, m.jma)}</td>
                        <td className="p-2 text-right tabular-nums text-font-teks-tebal">{formatCurrencyIDR(lang, m.jua)}</td>
                        <td className="p-2 text-right tabular-nums font-semibold text-font-teks-tebal">{formatCurrencyIDR(lang, m.totalShu)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-6 pb-4 md:pb-6 pt-4 border-t border-stroke">
                <Link href="/shu/distribution" className="text-sm font-medium text-orange-600 dark:text-orange-400 underline hover:text-orange-700">
                  {t('shu.report.dist.viewAll')} &rarr;
                </Link>
                <div className="flex gap-2">
                  <button type="button" className={`kop-btn kop-btn-ghost inline-flex items-center gap-1.5 text-xs h-8 px-3 ${exporting ? 'opacity-50' : ''}`} disabled={exporting} onClick={() => handleExport('distribution', 'pdf')}>
                    <IconFileExport className="h-3.5 w-3.5" /> {t('shu.actions.exportPdf')}
                  </button>
                  <button type="button" className={`kop-btn kop-btn-ghost inline-flex items-center gap-1.5 text-xs h-8 px-3 ${exporting ? 'opacity-50' : ''}`} disabled={exporting} onClick={() => handleExport('distribution', 'xlsx')}>
                    <IconDownload className="h-3.5 w-3.5" /> {t('shu.actions.exportExcel')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ======= TAB 3 -- Alokasi Dana ======= */}
          {tab === 'allocation' && (
            <div className="rounded-xl border border-stroke bg-panel shadow-sm">
              <div className="p-6 border-b border-stroke">
                <h3 className="font-semibold leading-none tracking-tight text-font-teks-tebal">{t('shu.report.alloc.title', { year })}</h3>
                <p className="mt-1.5 text-sm text-font-teks-tipis">{t('shu.report.alloc.subtitle', { amount: formatCurrencyIDR(lang, shuNeto) })}</p>
              </div>
              <div className="p-4 md:p-6 pt-0 md:pt-0">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
                  {/* Left: Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-stroke">
                          <th className="h-10 px-2 text-left text-xs font-medium text-font-teks-tipis">{t('shu.report.alloc.colAllocation')}</th>
                          <th className="h-10 px-2 text-center text-xs font-medium text-font-teks-tipis">{t('shu.report.alloc.colPercent')}</th>
                          <th className="h-10 px-2 text-right text-xs font-medium text-font-teks-tipis">{t('shu.report.alloc.colAmount')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(allocRows ?? []).map((r, i) => (
                          <tr key={r.id} className="border-b border-stroke/50">
                            <td className="p-2">
                              <div className="flex items-center gap-2">
                                <span className={`w-3 h-3 rounded-full shrink-0 ${ALLOC_CLR[r.id] ?? 'bg-gray-400'}`} />
                                <span className="text-font-teks-tebal">{t(r.nameKey)}</span>
                              </div>
                            </td>
                            <td className="p-2 text-center text-font-teks-tebal">{r.percent}%</td>
                            <td className="p-2 text-right tabular-nums text-font-teks-tebal">{formatCurrencyIDR(lang, allocAmts[i])}</td>
                          </tr>
                        ))}
                        <tr className="border-t-2 font-bold bg-background/60">
                          <td className="p-2 text-font-teks-tebal">Total</td>
                          <td className="p-2 text-center text-font-teks-tebal">100%</td>
                          <td className="p-2 text-right tabular-nums text-font-teks-tebal">{formatCurrencyIDR(lang, shuNeto)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Right: Visualization */}
                  <div>
                    <h4 className="text-sm font-semibold text-font-teks-tebal mb-4">{t('shu.report.alloc.visualization')}</h4>
                    <div className="space-y-3">
                      {(allocRows ?? []).map((r) => (
                        <div key={r.id}>
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span className="text-font-teks-tebal text-xs">{t(r.nameKey)}</span>
                            <span className="text-font-teks-tipis text-xs font-medium">{r.percent}%</span>
                          </div>
                          <div className="w-full h-6 bg-background rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${ALLOC_CLR[r.id] ?? 'bg-gray-400'}`}
                              style={{ width: `${r.percent}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Stacked bar */}
                    <div className="mt-6">
                      <h4 className="text-sm font-semibold text-font-teks-tebal mb-3">{t('shu.report.alloc.composition')}</h4>
                      <div className="w-full h-10 rounded-lg overflow-hidden flex">
                        {(allocRows ?? []).map((r) => (
                          <div
                            key={r.id}
                            className={`${ALLOC_CLR[r.id] ?? 'bg-gray-400'} transition-all duration-500`}
                            style={{ width: `${r.percent}%` }}
                            title={`${t(r.nameKey)}: ${r.percent}%`}
                          />
                        ))}
                      </div>
                      {/* Legend */}
                      <div className="flex flex-wrap gap-3 mt-3">
                        {(allocRows ?? []).map((r) => (
                          <div key={r.id} className="flex items-center gap-1.5 text-xs text-font-teks-tipis">
                            <span className={`w-2.5 h-2.5 rounded-full ${ALLOC_CLR[r.id] ?? 'bg-gray-400'}`} />
                            {t(r.nameKey)}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======= TAB 4 -- Slip SHU ======= */}
          {tab === 'slip' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {/* Left: Selector */}
              <div className="rounded-xl border border-stroke bg-panel shadow-sm lg:col-span-1">
                <div className="p-6">
                  <h3 className="text-base font-semibold tracking-tight text-font-teks-tebal">{t('shu.report.slip.title')}</h3>
                  <p className="mt-1 text-sm text-font-teks-tipis">{t('shu.report.slip.subtitle')}</p>

                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="text-xs font-medium text-font-teks-tebal">{t('shu.report.slip.selectMember')}</label>
                      <select
                        className="mt-1 w-full h-9 rounded-md border border-stroke bg-panel px-3 py-1.5 text-sm text-font-teks-tebal shadow-sm"
                        value={selectedMemberId}
                        onChange={(e) => setSelectedMemberId(e.target.value)}
                      >
                        {(members ?? []).map((m) => (
                          <option key={m.id} value={m.memberNo}>
                            {m.memberNo} - {m.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      className={`kop-btn kop-btn-primary w-full text-sm h-9 inline-flex items-center justify-center gap-2 ${exporting ? 'opacity-50' : ''}`}
                      disabled={exporting}
                      onClick={handlePrintSlip}
                    >
                      <IconPrinter className="h-3.5 w-3.5" /> {exporting ? 'Memproses...' : t('shu.report.slip.printSlip')}
                    </button>
                    <button
                      type="button"
                      className={`kop-btn kop-btn-ghost w-full text-sm h-9 border border-stroke ${exporting ? 'opacity-50' : ''}`}
                      disabled={exporting}
                      onClick={() => handleExport('distribution', 'pdf')}
                    >
                      {t('shu.report.slip.printBulk')}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Slip Preview */}
              {selMember && (
              <div className="rounded-xl border border-stroke bg-panel shadow-sm lg:col-span-2 print:shadow-none print:border-none">
                <div className="p-4 md:p-8 print:p-0">
                  <div className="max-w-[210mm] mx-auto bg-white dark:bg-gray-900 p-6 md:p-8 rounded-lg border border-stroke print:border-none">
                    {/* Koperasi header */}
                    <div className="text-center border-b-2 border-font-teks-tebal pb-4 mb-6">
                      <div className="text-lg font-bold uppercase tracking-wide text-font-teks-tebal">{t('shu.report.kopiFullName')}</div>
                      <div className="text-xs text-font-teks-tipis">{t('shu.report.badanHukum')}</div>
                      <div className="text-xs text-font-teks-tipis">{t('shu.report.slip.address')}</div>
                      <div className="text-xs text-font-teks-tipis">{t('shu.report.slip.contact')}</div>
                    </div>

                    {/* Doc title */}
                    <div className="text-center mb-6">
                      <div className="text-base font-bold uppercase text-font-teks-tebal">{t('shu.report.slip.docTitle')}</div>
                      <div className="text-sm text-font-teks-tipis">{t('shu.report.slip.fiscalYear', { year })}</div>
                    </div>

                    {/* Member info */}
                    <div className="grid grid-cols-[120px_16px_1fr] md:grid-cols-[140px_16px_1fr] text-sm gap-y-1 mb-6">
                      <span className="text-font-teks-tipis">{t('shu.report.slip.memberNo')}</span>
                      <span className="text-font-teks-tebal">:</span>
                      <span className="tabular-nums font-semibold text-font-teks-tebal">{selMember.memberNo}</span>
                      <span className="text-font-teks-tipis">{t('shu.report.slip.memberName')}</span>
                      <span className="text-font-teks-tebal">:</span>
                      <span className="font-semibold text-font-teks-tebal">{selMember.name}</span>
                    </div>

                    {/* Rincian table */}
                    <div className="border border-stroke rounded-lg overflow-hidden mb-4">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-background">
                            <th className="text-left py-2.5 px-4 text-xs font-semibold text-font-teks-tebal">{t('shu.report.slip.uraian')}</th>
                            <th className="text-right py-2.5 px-4 text-xs font-semibold text-font-teks-tebal">{t('shu.report.slip.jumlah')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-t border-stroke">
                            <td className="py-2.5 px-4 text-font-teks-tebal">{t('shu.report.slip.jma')}</td>
                            <td className="py-2.5 px-4 text-right tabular-nums text-font-teks-tebal">{formatCurrencyIDR(lang, selMember.jma)}</td>
                          </tr>
                          <tr className="border-t border-stroke">
                            <td className="py-2.5 px-4 text-font-teks-tebal">{t('shu.report.slip.jua')}</td>
                            <td className="py-2.5 px-4 text-right tabular-nums text-font-teks-tebal">{formatCurrencyIDR(lang, selMember.jua)}</td>
                          </tr>
                          <tr className="border-t-2 border-stroke bg-orange-50 dark:bg-orange-900/20">
                            <td className="py-2.5 px-4 font-bold text-font-teks-tebal">{t('shu.report.slip.totalReceived')}</td>
                            <td className="py-2.5 px-4 text-right tabular-nums font-bold text-orange-700 dark:text-orange-300">
                              {formatCurrencyIDR(lang, selMember.totalShu)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Terbilang */}
                    <div className="px-4 py-3 bg-background border border-stroke rounded-lg mb-8">
                      <span className="text-xs text-font-teks-tipis">{t('shu.report.slip.terbilang')}: </span>
                      <span className="text-sm italic font-semibold text-font-teks-tebal">{terbilang(selMember.totalShu)} rupiah</span>
                    </div>

                    {/* Signature area */}
                    <div className="grid grid-cols-2 gap-4 md:gap-8 mt-12">
                      <div className="text-center text-sm">
                        <div className="text-font-teks-tipis">{t('shu.report.slip.member')}</div>
                        <div className="mt-16 border-b border-stroke mx-4 md:mx-8" />
                        <div className="mt-1 font-semibold text-font-teks-tebal text-xs md:text-sm">{selMember.name}</div>
                      </div>
                      <div className="text-center text-sm">
                        <div className="text-font-teks-tipis text-xs">{t('shu.report.slip.cityDate', { year })}</div>
                        <div className="text-font-teks-tipis mt-0.5">{t('shu.report.slip.chairman')}</div>
                        <div className="mt-12 border-b border-stroke mx-4 md:mx-8" />
                        <div className="mt-1 font-semibold text-font-teks-tebal text-xs md:text-sm">{t('shu.report.slip.chairmanName')}</div>
                      </div>
                    </div>

                    {/* Disclaimer */}
                    <div className="mt-8 pt-3 border-t border-dashed border-stroke text-center">
                      <p className="text-[10px] text-font-teks-tipis">{t('shu.report.slip.disclaimer')}</p>
                    </div>
                  </div>
                </div>
              </div>
              )}
            </div>
          )}

          {/* ======= TAB 5 -- Perbandingan Tahunan ======= */}
          {tab === 'comparison' && (
            <div className="rounded-xl border border-stroke bg-panel shadow-sm">
              <div className="p-6 border-b border-stroke">
                <h3 className="font-semibold leading-none tracking-tight text-font-teks-tebal">{t('shu.report.comp.title')}</h3>
                <p className="mt-1.5 text-sm text-font-teks-tipis">{t('shu.report.comp.subtitle')}</p>
              </div>
              <div className="p-4 md:p-6 pt-0 md:pt-0">
                {/* Comparison table */}
                <div className="overflow-x-auto mt-4">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-stroke">
                        <th className="h-10 px-2 text-left text-xs font-medium text-font-teks-tipis w-[160px] md:w-[200px]">
                          {t('shu.report.comp.description')}
                        </th>
                        {cmpYears.map((y) => (
                          <th key={y} className="h-10 px-2 text-right text-xs font-medium text-font-teks-tipis">
                            {y}
                          </th>
                        ))}
                        <th className="h-10 px-2 text-center text-xs font-medium text-font-teks-tipis w-[80px] md:w-[100px]">
                          {t('shu.report.comp.best')}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {cmpRows.map((row, ri) => (
                        <tr key={ri} className={`border-b border-stroke/50 ${row.hl ? 'bg-orange-50 dark:bg-orange-900/10 font-bold' : ''}`}>
                          <td className="p-2 text-font-teks-tebal">{t(row.labelKey)}</td>
                          {row.values.map((val, ci) => {
                            const prev = ci > 0 ? row.values[ci - 1] : null
                            const growth = prev && prev !== 0 ? ((val - prev) / prev) * 100 : null
                            const isPos = growth !== null && growth > 0
                            const isNeg = growth !== null && growth < 0
                            const growthClr = row.higher
                              ? isPos
                                ? 'text-emerald-600'
                                : isNeg
                                  ? 'text-rose-600'
                                  : ''
                              : isNeg
                                ? 'text-emerald-600'
                                : isPos
                                  ? 'text-rose-600'
                                  : ''
                            return (
                              <td key={ci} className="p-2 text-right">
                                <div className="tabular-nums text-font-teks-tebal text-xs md:text-sm">{formatCurrencyIDR(lang, val)}</div>
                                {growth !== null && growth !== 0 && (
                                  <div className={`text-[11px] font-medium ${growthClr}`}>
                                    {growth > 0 ? '+' : ''}
                                    {growth.toFixed(1)}%
                                  </div>
                                )}
                              </td>
                            )
                          })}
                          <td className="p-2 text-center">
                            <span className="inline-flex items-center rounded-md bg-emerald-500 px-2 py-0.5 text-xs font-semibold text-white shadow-sm">
                              {cmpYears[row.best]}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Summary stats */}
                {cmpRows.length >= 5 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                  <div className="rounded-lg border border-stroke p-4">
                    <div className="text-xs text-font-teks-tipis">{t('shu.report.comp.incomeGrowth')}</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600">
                      +{(((cmpRows[0].values[3] - cmpRows[0].values[0]) / cmpRows[0].values[0]) * 100).toFixed(1)}%
                    </div>
                    <div className="text-xs text-font-teks-tipis mt-0.5">
                      {t('shu.report.comp.increase', { amount: formatCurrencyIDR(lang, cmpRows[0].values[3] - cmpRows[0].values[0]) })}
                    </div>
                  </div>
                  <div className="rounded-lg border border-stroke p-4">
                    <div className="text-xs text-font-teks-tipis">{t('shu.report.comp.netoGrowth')}</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600">
                      +{(((cmpRows[4].values[3] - cmpRows[4].values[0]) / cmpRows[4].values[0]) * 100).toFixed(1)}%
                    </div>
                    <div className="text-xs text-font-teks-tipis mt-0.5">
                      {t('shu.report.comp.increase', { amount: formatCurrencyIDR(lang, cmpRows[4].values[3] - cmpRows[4].values[0]) })}
                    </div>
                  </div>
                  <div className="rounded-lg border border-stroke p-4">
                    <div className="text-xs text-font-teks-tipis">{t('shu.report.comp.avgNeto')}</div>
                    <div className="mt-1 text-2xl font-bold text-font-teks-tebal">
                      {formatCurrencyIDR(lang, cmpRows[4].values.reduce((a, b) => a + b, 0) / cmpYears.length)}
                    </div>
                    <div className="text-xs text-font-teks-tipis mt-0.5">{t('shu.report.comp.fromYears', { count: cmpYears.length })}</div>
                  </div>
                </div>
                )}

                {/* Bar chart */}
                {cmpRows.length >= 5 && (
                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-font-teks-tebal mb-4">{t('shu.report.comp.trendTitle')}</h4>
                  <div className="flex items-end gap-3 h-40">
                    {cmpYears.map((y, i) => {
                      const val = cmpRows[4].values[i]
                      const max = Math.max(...cmpRows[4].values)
                      const pct = max > 0 ? (val / max) * 100 : 0
                      return (
                        <div key={y} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-[10px] tabular-nums text-font-teks-tipis">{formatCurrencyIDR(lang, val)}</span>
                          <div className="w-full bg-orange-500 rounded-t-md transition-all duration-500" style={{ height: `${pct}%` }} />
                          <span className="text-xs font-semibold text-font-teks-tebal mt-1">{y}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
