'use client'

import React from 'react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'

import ShuTrendChart from '../shared/ShuTrendChart'
import { ShuPageSkeleton, ShuErrorBanner } from '../shared/ShuLoadingStates'
import {
  IconDollarSign, IconReceipt, IconCalculator, IconLandmark, IconWallet,
  IconTrendUp, IconTrendDown, IconUsers, IconFileText, IconHistory,
} from '@/components/icons'
import { useShuContext } from '../shared/ShuContext'
import { formatCurrencyIDR } from '../shared/shuHelpers'

/* ---------- KPI icon + color mapping ---------- */
const KPI_META: Record<string, { icon: React.ReactNode; bg: string; text: string }> = {
  pendapatan: { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-600', icon: <IconDollarSign className="h-5 w-5" /> },
  biaya: { bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-600', icon: <IconReceipt className="h-5 w-5" /> },
  bruto: { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-600', icon: <IconCalculator className="h-5 w-5" /> },
  pajak: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600', icon: <IconLandmark className="h-5 w-5" /> },
  neto: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600', icon: <IconWallet className="h-5 w-5" /> },
}

export default function SHUDashboard() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { year, setYear, fiscalYears, kpis: kpiSlice, trend: trendSlice, shuStatus: statusSlice, refetchSlice } = useShuContext()

  const kpis = kpiSlice.data
  const trend = trendSlice.data
  const shuStatus = statusSlice.data

  if (kpiSlice.loading && !kpis) return <ShuPageSkeleton />
  if (kpiSlice.error) return <div className="p-2"><ShuErrorBanner message={kpiSlice.error} onRetry={() => refetchSlice('kpis')} /></div>

  return (
    <div className="p-1 md:p-2 space-y-2">
      {/* ===== Panel: Judul & Laporan ===== */}
      <div className="bg-panel border border-stroke rounded-xl p-3 md:p-4">
        {/* Header row */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-font-teks-tebal">{t('shu.dashboard.title')}</h1>
            <p className="mt-0.5 text-xs text-font-teks-tipis">{t('shu.dashboard.subtitle', { year })}</p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-center">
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
            <span className={`inline-flex items-center justify-center rounded-md px-2.5 py-0.5 text-xs font-semibold ${
              (shuStatus ?? 'pending') === 'calculated' ? 'bg-emerald-500 text-white'
              : (shuStatus ?? 'pending') === 'locked' ? 'bg-blue-500 text-white'
              : 'bg-yellow-500 text-white'
            }`}>
              {t(`shu.status.${shuStatus ?? 'pending'}`)}
            </span>
          </div>
        </div>

        {/* KPI grid */}
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {(kpis ?? []).map((k) => {
            const meta = KPI_META[k.key] ?? KPI_META.neto
            const hasDelta = k.deltaPct !== 0
            return (
              <div key={k.key} className="bg-panel border border-stroke rounded-lg p-3">
                <div className="flex items-start justify-between">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full ${meta.bg}`}>
                    <span className={meta.text}>{meta.icon}</span>
                  </div>
                  {hasDelta ? (
                    <div className={`flex items-center gap-0.5 text-[10px] font-medium ${k.deltaPct > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {k.deltaPct > 0 ? <IconTrendUp className="h-3.5 w-3.5" /> : <IconTrendDown className="h-3.5 w-3.5" />}
                      {k.deltaPct > 0 ? '+' : ''}{k.deltaPct.toFixed(1)}%
                    </div>
                  ) : null}
                </div>

                <div className="mt-2">
                  <div className="text-[11px] text-font-teks-tipis">{t(k.labelKey)}</div>
                  <div className="mt-0.5 text-sm font-bold text-font-teks-tebal tabular-nums">{formatCurrencyIDR(lang, k.value)}</div>
                </div>

                {hasDelta ? (
                  <p className="mt-1 text-[10px] text-font-teks-tipis">
                    {k.deltaPct > 0 ? '+' : ''}{k.deltaPct.toFixed(1)}% {t('shu.kpi.vsLastYear')}
                  </p>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>

      {/* ===== Grid: Tren SHU (2/3) + Aksi Cepat (1/3) ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Tren SHU — spans 2 columns on lg */}
        <div className="lg:col-span-2">
          <ShuTrendChart
            title={t('shu.dashboard.trendTitle')}
            points={trend ?? []}
            legend={{ brutoLabel: t('shu.legend.bruto'), netoLabel: t('shu.legend.neto') }}
          />
        </div>

        {/* Aksi Cepat — colored cards, white text, hover shadow + scale */}
        <div className="lg:col-span-1 bg-panel border border-stroke rounded-xl p-3 flex flex-col self-start">
          <div className="text-sm font-semibold text-font-teks-tebal">{t('shu.dashboard.quickActions')}</div>
          <p className="mt-0.5 text-[11px] text-font-teks-tipis">{t('shu.dashboard.quickActionsHint')}</p>

          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <Link
              href="/shu/calculation"
              className="flex flex-col items-center justify-center gap-0.5 rounded-md py-2 px-1.5 text-center
                         bg-gradient-to-br from-blue-600/70 to-blue-700/85 text-white/90 hover:shadow-lg hover:scale-[1.03] active:scale-[0.98] transition-all duration-150"
            >
              <IconCalculator className="h-4 w-4" />
              <span className="text-[10px] font-medium text-white">{t('shu.actions.calculate')}</span>
            </Link>
            <Link
              href="/shu/distribution"
              className="flex flex-col items-center justify-center gap-0.5 rounded-md py-2 px-1.5 text-center
                         bg-gradient-to-br from-emerald-600/70 to-emerald-700/85 text-white/90 hover:shadow-lg hover:scale-[1.03] active:scale-[0.98] transition-all duration-150"
            >
              <IconUsers className="h-4 w-4" />
              <span className="text-[10px] font-medium text-white">{t('shu.actions.viewDistribution')}</span>
            </Link>
            <Link
              href="/shu/reports"
              className="flex flex-col items-center justify-center gap-0.5 rounded-md py-2 px-1.5 text-center
                         bg-gradient-to-br from-amber-600/70 to-amber-700/85 text-white/90 hover:shadow-lg hover:scale-[1.03] active:scale-[0.98] transition-all duration-150"
            >
              <IconFileText className="h-4 w-4" />
              <span className="text-[10px] font-medium text-white">{t('shu.actions.printReport')}</span>
            </Link>
            <Link
              href="/shu/history"
              className="flex flex-col items-center justify-center gap-0.5 rounded-md py-2 px-1.5 text-center
                         bg-gradient-to-br from-purple-600/70 to-purple-700/85 text-white/90 hover:shadow-lg hover:scale-[1.03] active:scale-[0.98] transition-all duration-150"
            >
              <IconHistory className="h-4 w-4" />
              <span className="text-[10px] font-medium text-white">{t('shu.actions.auditHistory')}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
