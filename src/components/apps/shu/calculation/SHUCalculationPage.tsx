'use client'

import React from 'react'
import { useTranslation } from 'react-i18next'

import { useShuContext } from '../shared/ShuContext'
import { ShuPageSkeleton, ShuErrorBanner } from '../shared/ShuLoadingStates'
import { IconCalculator, IconLock, IconFileText } from '@/components/icons'
import { formatCurrencyIDR } from '../shared/shuHelpers'
import { exportReport } from '../shared/shuService'

export default function SHUCalculationPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const {
    year, setYear, fiscalYears,
    incomeStatement: stmtSlice,
    calculateShu, lockShu,
    refetchSlice,
  } = useShuContext()
  const [actionLoading, setActionLoading] = React.useState(false)

  const rows = stmtSlice.data

  const handleCalculate = React.useCallback(async () => {
    setActionLoading(true)
    try {
      await calculateShu()
    } finally {
      setActionLoading(false)
    }
  }, [calculateShu])

  const handleLock = React.useCallback(async () => {
    setActionLoading(true)
    try {
      await lockShu()
    } finally {
      setActionLoading(false)
    }
  }, [lockShu])

  const handlePreview = React.useCallback(async () => {
    const blob = await exportReport('calculation', year, 'pdf')
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  }, [year])

  if (stmtSlice.loading && !rows) return <ShuPageSkeleton />
  if (stmtSlice.error) return <div className="p-2"><ShuErrorBanner message={stmtSlice.error} onRetry={() => refetchSlice('incomeStatement')} /></div>

  return (
    <div className="p-1 md:p-2 space-y-2">
      {/* ===== Header Panel ===== */}
      <div className="bg-panel border border-stroke rounded-xl p-3 md:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-font-teks-tebal">{t('shu.calculation.title')}</h1>
            <div className="mt-0.5 text-xs text-font-teks-tipis">{t('shu.calculation.subtitle')}</div>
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
            <button type="button" className="kop-btn kop-btn-primary inline-flex items-center gap-1.5 text-xs h-8 px-3 disabled:opacity-50" onClick={handleCalculate} disabled={actionLoading}>
              <IconCalculator className="h-3.5 w-3.5" />
              {t('shu.actions.calculate')}
            </button>
            <button type="button" className="kop-btn kop-btn-ghost inline-flex items-center gap-1.5 text-xs h-8 px-3 disabled:opacity-50" onClick={handleLock} disabled={actionLoading}>
              <IconLock className="h-3.5 w-3.5" />
              {t('shu.actions.lockCalculation')}
            </button>
            <button type="button" className="kop-btn kop-btn-ghost inline-flex items-center gap-1.5 text-xs h-8 px-3" onClick={handlePreview}>
              <IconFileText className="h-3.5 w-3.5" />
              {t('shu.actions.previewPrint')}
            </button>
          </div>
        </div>
      </div>

      {/* ===== Income Statement Card ===== */}
      <div className="bg-panel border border-stroke rounded-xl shadow-sm">
        <div className="p-3 md:p-4">
          <h2 className="text-sm font-semibold leading-none tracking-tight text-font-teks-tebal">{t('shu.calculation.incomeStatementTitle')}</h2>
          <p className="mt-1 text-xs text-font-teks-tipis">{t('shu.calculation.subtitle')}</p>
        </div>

        <div className="px-3 pb-3 md:px-4 md:pb-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-font-teks-tipis border-b border-stroke">
                <th className="h-10 px-2 w-[60%]">{t('shu.table.account')}</th>
                <th className="h-10 px-2 text-right w-[40%]">{t('shu.table.amount')}</th>
              </tr>
            </thead>
            <tbody>
              {(rows ?? []).map((r, idx) => {
                const isSection = r.kind === 'section'
                const isSubtotal = r.kind === 'subtotal'
                const isHighlight = r.kind === 'highlight'
                const amount = r.negative ? -Math.abs(r.amount) : r.amount
                const label = t(r.labelKey)
                const isBruto = r.labelKey === 'shu.statement.shuBruto'
                const isNeto = r.labelKey === 'shu.statement.shuNeto'
                const isTax = r.labelKey === 'shu.statement.taxCorporate'
                return (
                  <tr
                    key={idx}
                    className={
                      (
                        'border-b border-stroke/60 ' +
                        (isSection ? 'bg-transparent' : '') +
                        ((isBruto || isNeto) ? 'bg-orange-50 dark:bg-orange-900/10' : '') +
                        (isHighlight && !isBruto && !isNeto ? 'font-semibold' : '')
                      ).trim()
                    }
                  >
                    <td className={
                      ('p-2 ' +
                        (isSection ? 'pt-4 text-font-teks-tebal font-semibold' : '') +
                        (!isSection && !isSubtotal && !isHighlight ? 'pl-8' : '') +
                        (isBruto ? 'border-t-2 border-orange-200 dark:border-orange-800 font-bold text-orange-700 dark:text-orange-300' : '') +
                        (isNeto ? 'border-t-2 border-orange-300 dark:border-orange-700 text-base font-bold text-orange-800 dark:text-orange-200' : '')
                      ).trim()
                    }>
                      {isSubtotal ? <span className="font-semibold text-font-teks-tebal">{label}</span> : label}
                    </td>
                    <td className={
                      ('p-2 text-right tabular-nums ' +
                        (isSection ? 'text-font-teks-tipis' : '') +
                        (isBruto ? 'border-t-2 border-orange-200 dark:border-orange-800 font-bold text-orange-700 dark:text-orange-300' : '') +
                        (isNeto ? 'border-t-2 border-orange-300 dark:border-orange-700 text-base font-bold text-orange-800 dark:text-orange-200' : '') +
                        (isTax ? 'text-rose-600 dark:text-rose-400' : '')
                      ).trim()
                    }>
                      {isSection ? null : (
                        <span className={
                          isBruto || isNeto || isTax ? '' :
                          (amount < 0 ? 'text-rose-700 dark:text-rose-300' : 'text-font-teks-tebal')
                        }>
                          {formatCurrencyIDR(lang, amount)}
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
