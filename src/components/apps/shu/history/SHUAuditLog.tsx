'use client'

import React from 'react'
import { useTranslation } from 'react-i18next'

import { useShuContext } from '../shared/ShuContext'
import { ShuPageSkeleton, ShuErrorBanner } from '../shared/ShuLoadingStates'
import { IconChevronLeft, IconChevronRight } from '@/components/icons'
import { formatCurrencyIDR, formatDateTime } from '../shared/shuHelpers'
import { type ShuActivity } from '../shared/shuService'

function categoryBadge(t: (k: string, p?: any) => string, category: ShuActivity['category']) {
  const base = 'inline-flex items-center justify-center px-2.5 py-0.5 rounded-md font-semibold text-[10px]'
  switch (category) {
    case 'calculation':
      return <span className={`${base} bg-blue-500 text-white`}>{t('shu.audit.category.calculation')}</span>
    case 'distribution':
      return <span className={`${base} bg-emerald-500 text-white`}>{t('shu.audit.category.distribution')}</span>
    case 'payment':
      return <span className={`${base} bg-orange-600 text-white`}>{t('shu.audit.category.payment')}</span>
    case 'configuration':
      return <span className={`${base} bg-purple-500 text-white`}>{t('shu.audit.category.configuration')}</span>
    default:
      return <span className={`${base} bg-stone-200 dark:bg-stone-700 text-stone-800 dark:text-stone-200`}>{t('shu.audit.category.audit')}</span>
  }
}

export default function SHUAuditLog() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const {
    year, setYear, fiscalYears,
    auditLog: auditSlice,
    refetchSlice,
  } = useShuContext()

  const all = auditSlice.data
  const [query, setQuery] = React.useState('')

  const resolvedParams = React.useCallback(
    (a: ShuActivity) => {
      const p = a.messageParams
      if (!p) return undefined
      if (a.messageKey === 'shu.audit.activity.paidMember' && typeof p.amount === 'number') {
        return { ...p, amount: formatCurrencyIDR(lang, p.amount) }
      }
      return p
    },
    [lang],
  )

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return all ?? []
    return (all ?? []).filter((a) => {
      const msg = t(a.messageKey, resolvedParams(a)).toLowerCase()
      const actor = t(a.actorRoleKey).toLowerCase()
      return msg.includes(q) || actor.includes(q)
    })
  }, [all, query, t, resolvedParams])

  const counts = React.useMemo(() => {
    const c = { calculation: 0, distribution: 0, payment: 0, configuration: 0 }
    for (const a of filtered) {
      if (a.category === 'calculation') c.calculation++
      else if (a.category === 'distribution') c.distribution++
      else if (a.category === 'payment') c.payment++
      else if (a.category === 'configuration') c.configuration++
    }
    return c
  }, [filtered])

  const [pageSize, setPageSize] = React.useState<number>(5)
  const [page, setPage] = React.useState(1)
  const totalPages = pageSize === 0 ? 1 : Math.max(1, Math.ceil(filtered.length / pageSize))
  const pageRows = pageSize === 0 ? filtered : filtered.slice((page - 1) * pageSize, (page - 1) * pageSize + pageSize)

  React.useEffect(() => {
    setPage((p) => Math.min(Math.max(1, p), totalPages))
  }, [totalPages])

  const dotColor = (cat: ShuActivity['category']) => {
    switch (cat) {
      case 'calculation': return 'bg-blue-500'
      case 'distribution': return 'bg-emerald-500'
      case 'payment': return 'bg-orange-600'
      case 'configuration': return 'bg-purple-500'
      default: return 'bg-stone-400'
    }
  }

  if (auditSlice.loading && !all) return <ShuPageSkeleton />
  if (auditSlice.error) return <div className="p-2"><ShuErrorBanner message={auditSlice.error} onRetry={() => refetchSlice('auditLog')} /></div>

  return (
    <div className="p-1 md:p-2 space-y-2">
      {/* ===== Header Panel with Activity Count Grid ===== */}
      <div className="bg-panel border border-stroke rounded-xl p-3 md:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-font-teks-tebal">{t('shu.audit.title')}</h1>
            <div className="mt-0.5 text-xs text-font-teks-tipis">{t('shu.audit.subtitle')}</div>
          </div>
        </div>

        {/* Activity count grid cards */}
        <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {[
            { label: t('shu.audit.metrics.calculation'), value: counts.calculation, color: 'bg-blue-500' },
            { label: t('shu.audit.metrics.distribution'), value: counts.distribution, color: 'bg-emerald-500' },
            { label: t('shu.audit.metrics.payment'), value: counts.payment, color: 'bg-orange-600' },
            { label: t('shu.audit.metrics.configuration'), value: counts.configuration, color: 'bg-purple-500' },
          ].map((s) => (
            <div key={s.label} className="rounded-lg border border-stroke bg-panel p-2.5">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${s.color}`} />
                <div>
                  <div className="text-[10px] text-font-teks-tipis">{s.label}</div>
                  <div className="text-base font-bold text-font-teks-tebal tabular-nums">{s.value}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== Activity Log Panel (search + year inside) ===== */}
      <div className="bg-panel border border-stroke rounded-xl shadow-sm">
        <div className="p-3 md:p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-font-teks-tebal">{t('shu.audit.activityTitle')}</h2>
              <span className="rounded-md border border-stroke px-2 py-0.5 text-[10px] font-semibold text-font-teks-tebal bg-background">
                {filtered.length}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <input
                className="h-8 w-full sm:w-[220px] rounded-md border border-stroke bg-panel px-2.5 py-1 text-xs shadow-sm
                           focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder={t('shu.audit.searchPlaceholder')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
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

        <div className="px-3 pb-3 md:px-4 md:pb-4">
          {pageRows.length === 0 ? (
            <div className="text-xs text-font-teks-tipis">{t('shu.common.empty')}</div>
          ) : (
            <div className="space-y-0">
              {pageRows.map((a, i) => (
                <div key={a.id} className="flex gap-3">
                  {/* Timeline rail */}
                  <div className="w-5 flex flex-col items-center">
                    <div className={`w-2.5 h-2.5 rounded-full mt-1.5 ring-2 ring-white dark:ring-gray-800 ${dotColor(a.category)}`} />
                    {i < pageRows.length - 1 && <div className="w-0.5 flex-1 bg-stroke my-0.5" />}
                  </div>
                  {/* Content */}
                  <div className="flex-1 pb-4">
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {categoryBadge(t, a.category)}
                          <span className="text-[10px] text-font-teks-tipis">{t(a.actorRoleKey)}</span>
                        </div>
                        <div className="mt-0.5 text-xs text-font-teks-tebal">{t(a.messageKey, resolvedParams(a))}</div>
                      </div>
                      <div className="text-[10px] text-font-teks-tipis whitespace-nowrap">{formatDateTime(lang, a.atIso)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination — DataTable style */}
          <div className="mt-4 pt-3 border-t border-stroke flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-font-teks-tipis">{t('common.rowsPerPage')}</span>
                <select
                  className="h-8 w-[70px] rounded-md border border-stroke bg-panel px-1.5 text-xs shadow-sm"
                  value={pageSize}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setPageSize(v)
                    setPage(1)
                  }}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={0}>{t('common.all')}</option>
                </select>
              </div>
              <span className="text-xs text-font-teks-tipis">
                {t('common.pageOf', { page, total: totalPages })}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {pageSize > 0 && (
              <>
              <button
                type="button"
                className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-stroke text-font-teks-tipis hover:bg-black/[0.03] dark:hover:bg-white/[0.08] disabled:opacity-40 transition"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                <IconChevronLeft className="h-4 w-4" />
              </button>
              {(() => {
                const pages: (number | '...')[] = []
                if (totalPages <= 7) {
                  for (let i = 1; i <= totalPages; i++) pages.push(i)
                } else {
                  pages.push(1)
                  if (page > 3) pages.push('...')
                  for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i)
                  if (page < totalPages - 2) pages.push('...')
                  pages.push(totalPages)
                }
                return pages.map((pg, idx) =>
                  pg === '...' ? (
                    <span key={`ellipsis-${idx}`} className="h-10 min-w-[2.5rem] inline-flex items-center justify-center text-xs text-font-teks-tipis">...</span>
                  ) : (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => setPage(pg as number)}
                      className={
                        'h-10 min-w-[2.5rem] px-3 rounded-lg text-sm font-semibold transition ' +
                        (pg === page
                          ? 'bg-kop-sidebar text-white shadow-sm'
                          : 'text-font-teks-tipis hover:bg-black/[0.03] dark:hover:bg-white/[0.08]')
                      }
                    >
                      {pg}
                    </button>
                  ),
                )
              })()}
              <button
                type="button"
                className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-stroke text-font-teks-tipis hover:bg-black/[0.03] dark:hover:bg-white/[0.08] disabled:opacity-40 transition"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
              >
                <IconChevronRight className="h-4 w-4" />
              </button>
              </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
