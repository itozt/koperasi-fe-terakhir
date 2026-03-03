'use client'

import React from 'react'
import { useTranslation } from 'react-i18next'

import { useShuContext } from '../shared/ShuContext'
import { ShuPageSkeleton, ShuErrorBanner } from '../shared/ShuLoadingStates'
import { IconCheck, IconXCircle, IconX } from '@/components/icons'
import { formatCurrencyIDR, formatDateTime } from '../shared/shuHelpers'
import { type ShuAllocationRow } from '../shared/shuService'

export default function SHUAllocationConfig() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const {
    year, setYear, fiscalYears,
    incomeStatement: stmtSlice,
    allocationConfig: allocSlice,
    allocationHistory: historySlice,
    shuNeto,
    updateAllocationConfig,
    refetchSlice,
  } = useShuContext()
  const [saving, setSaving] = React.useState(false)

  // Local editable rows — sync from context when allocation config changes
  const [rows, setRows] = React.useState<ShuAllocationRow[]>([])
  React.useEffect(() => {
    if (allocSlice.data) setRows(allocSlice.data)
  }, [allocSlice.data])

  const totalPercent = rows.reduce((acc, r) => acc + (Number.isFinite(r.percent) ? r.percent : 0), 0)
  const isValid = Math.abs(totalPercent - 100) < 0.0001

  const [toast, setToast] = React.useState<{ type: 'success' | 'error'; msg: string } | null>(null)

  const handleSaveConfig = async () => {
    if (!isValid) {
      setToast({ type: 'error', msg: t('shu.allocation.toast.error') })
      setTimeout(() => setToast(null), 3000)
      return
    }
    setSaving(true)
    try {
      const result = await updateAllocationConfig(rows)
      setToast({ type: result.success ? 'success' : 'error', msg: result.success ? t('shu.allocation.toast.success') : result.message })
    } catch {
      setToast({ type: 'error', msg: 'Gagal menyimpan konfigurasi' })
    } finally {
      setSaving(false)
      setTimeout(() => setToast(null), 3000)
    }
  }

  const history = historySlice.data

  if ((stmtSlice.loading || allocSlice.loading) && !stmtSlice.data) return <ShuPageSkeleton />
  if (stmtSlice.error) return <div className="p-2"><ShuErrorBanner message={stmtSlice.error} onRetry={() => refetchSlice('incomeStatement')} /></div>

  return (
    <div className="p-1 md:p-2 space-y-2">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2.5 rounded-lg border px-4 py-3 shadow-lg text-sm font-medium bg-white dark:bg-gray-800 animate-toast-in ${
            toast.type === 'success'
              ? 'border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
              : 'border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-300'
          }`}
        >
          {toast.type === 'success' ? (
            <IconCheck className="h-4 w-4 text-emerald-500" />
          ) : (
            <IconXCircle className="h-4 w-4 text-rose-500" />
          )}
          <span>{toast.msg}</span>
          <button type="button" onClick={() => setToast(null)} className="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <IconX className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* ===== Header Panel ===== */}
      <div className="bg-panel border border-stroke rounded-xl p-3 md:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-font-teks-tebal">{t('shu.allocation.title')}</h1>
            <div className="mt-0.5 text-xs text-font-teks-tipis">{t('shu.allocation.subtitle')}</div>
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
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* ===== Config Table Panel (2/3) ===== */}
        <div className="lg:col-span-2 bg-panel border border-stroke rounded-xl shadow-sm">
          <div className="p-3 md:p-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold leading-none tracking-tight text-font-teks-tebal">{t('shu.allocation.configTitle')}</h2>
            <button type="button" className={`kop-btn kop-btn-primary text-xs h-8 px-3 ${saving ? 'opacity-50 cursor-not-allowed' : ''}`} onClick={handleSaveConfig} disabled={saving}>{saving ? t('shu.common.saving') ?? 'Menyimpan...' : t('shu.actions.saveConfig')}</button>
          </div>

          <div className="px-3 pb-3 md:px-4 md:pb-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg border border-stroke bg-panel p-3 flex items-center justify-between">
                <div>
                  <div className="text-xs text-font-teks-tipis">{t('shu.allocation.netShu')}</div>
                  <div className="mt-0.5 text-base font-bold text-font-teks-tebal tabular-nums">{formatCurrencyIDR(lang, shuNeto)}</div>
                </div>
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500 text-white">
                  {t('shu.status.calculated')}
                </span>
              </div>
              <div className="rounded-lg border border-stroke bg-panel p-3">
                <div className="text-xs text-font-teks-tipis">{t('shu.allocation.totalPercent')}</div>
                <div className="mt-0.5 flex items-center gap-2">
                  <div className="text-base font-bold text-font-teks-tebal tabular-nums">{totalPercent.toFixed(0)}%</div>
                  <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[10px] font-semibold ${isValid ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {isValid ? t('shu.allocation.valid', { total: 100 }) : t('shu.allocation.invalid', { total: 100 })}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-font-teks-tipis border-b border-stroke">
                    <th className="h-8 px-2">{t('shu.allocation.table.allocation')}</th>
                    <th className="h-8 px-2 w-[140px] text-center">{t('shu.allocation.table.percent')}</th>
                    <th className="h-8 px-2 text-right w-[180px]">{t('shu.allocation.table.amount')}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const amount = (shuNeto * (Number.isFinite(r.percent) ? r.percent : 0)) / 100
                    return (
                      <tr key={r.id} className="border-b border-stroke/60 hover:bg-background/50">
                        <td className="p-2 text-sm text-font-teks-tebal">{t(r.nameKey)}</td>
                        <td className="p-2 text-center">
                          <input
                            className="h-8 w-[100px] rounded-md border border-stroke bg-panel px-2 py-1 text-center text-sm shadow-sm
                                       focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                            type="number"
                            value={r.percent}
                            min={0}
                            max={100}
                            step={0.5}
                            onChange={(e) => {
                              const next = Number(e.target.value)
                              setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, percent: Number.isFinite(next) ? next : 0 } : x)))
                            }}
                          />
                        </td>
                        <td className="p-2 text-right tabular-nums text-sm text-font-teks-tebal">{formatCurrencyIDR(lang, amount)}</td>
                      </tr>
                    )
                  })}
                  <tr className="font-semibold" style={{ backgroundColor: 'var(--background-tabel)' }}>
                    <td className="p-2 text-sm text-font-teks-tebal" colSpan={2}>{t('shu.allocation.table.total')}</td>
                    <td className="p-2 text-right tabular-nums text-sm text-font-teks-tebal">{formatCurrencyIDR(lang, shuNeto)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ===== History Panel (1/3) ===== */}
        <div className="bg-panel border border-stroke rounded-xl shadow-sm">
          <div className="p-3 md:p-4">
            <h2 className="text-sm font-semibold leading-none tracking-tight text-font-teks-tebal">{t('shu.allocation.historyTitle')}</h2>
          </div>
          <div className="px-3 pb-3 md:px-4 md:pb-4">
            <div className="relative space-y-5">
              <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-stroke" />
              {(history ?? []).map((h) => (
                <div key={h.id} className="relative pl-7">
                  <div className="absolute left-0 top-0.5 h-[13px] w-[13px] rounded-full border-2 border-blue-500 dark:border-blue-400 bg-panel" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-font-teks-tebal">{formatDateTime(lang, h.atIso)}</div>
                    <div className="mt-0.5 text-xs text-font-teks-tebal">{t(h.messageKey, h.messageParams)}</div>
                    <div className="mt-0.5">
                      <span className="inline-flex items-center rounded-full bg-background px-2 py-0.5 text-[10px] text-font-teks-tipis">
                        {t(h.actorKey)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
