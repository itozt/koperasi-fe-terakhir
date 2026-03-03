'use client'

import React, { useEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { IconChevronDown, IconChevronLeft, IconChevronRight } from '../icons'

export type TableColumn<T> = {
  key: keyof T & string
  label: string
  render?: (row: T) => React.ReactNode
  className?: string
}

type Props<T> = {
  columns: Array<TableColumn<T>>
  visibleKeys: string[]
  rows: T[]
  getRowId: (row: T) => string | number
  onRowClick?: (row: T) => void
  emptyText?: string
  maxHeightClassName?: string
  stickyHeader?: boolean
  scrollToRowId?: string | number | null
  scrollBehavior?: ScrollBehavior
  pageSize?: number
  pageSizeOptions?: number[]
  sortable?: boolean
  defaultSortKey?: string
  defaultSortDir?: 'asc' | 'desc'
}

const DataTable = <T,>({
  columns,
  visibleKeys,
  rows,
  getRowId,
  onRowClick,
  emptyText,
  maxHeightClassName,
  stickyHeader = false,
  scrollToRowId = null,
  scrollBehavior = 'smooth',
  pageSize = 0,
  pageSizeOptions,
  sortable = true,
  defaultSortKey,
  defaultSortDir = 'asc',
}: Props<T>) => {
  const { t } = useTranslation()
  const resolvedEmptyText = emptyText ?? t('no_data')
  const visibleColumns = columns.filter((c) => visibleKeys.includes(c.key))

  const containerRef = useRef<HTMLDivElement | null>(null)
  const [page, setPage] = React.useState(1)
  const [sortKey, setSortKey] = React.useState<string | null>(defaultSortKey ?? null)
  const [sortDir, setSortDir] = React.useState<'asc' | 'desc'>(defaultSortKey ? defaultSortDir : 'asc')

  const initialPageSize = Math.max(0, Math.floor(pageSize))
  const [pageSizeValue, setPageSizeValue] = React.useState(initialPageSize)

  const enablePaginationUI = initialPageSize > 0 || (pageSizeOptions?.length ?? 0) > 0

  useEffect(() => {
    setPageSizeValue(initialPageSize)
  }, [initialPageSize])

  const effectivePageSize = pageSizeValue
  const resolvedPageSizeOptions = useMemo(() => {
    if (!enablePaginationUI) return [] as number[]

    const base = (pageSizeOptions?.length ? pageSizeOptions : [10, 20, 50, 0])
      .map((n) => {
        const v = Number(n)
        if (!Number.isFinite(v)) return 0
        const iv = Math.floor(v)
        return iv <= 0 ? 0 : iv
      })

    const set = new Set<number>(base)
    if (initialPageSize > 0) set.add(initialPageSize)
    set.add(0) // ensure "Semua" exists

    const arr = Array.from(set)
    const positives = arr.filter((n) => n > 0).sort((a, b) => a - b)
    const hasAll = arr.includes(0)
    return hasAll ? [...positives, 0] : positives
  }, [enablePaginationUI, pageSizeOptions, initialPageSize])

  const totalPages = useMemo(() => {
    if (!effectivePageSize) return 1
    return Math.max(1, Math.ceil(rows.length / effectivePageSize))
  }, [rows.length, effectivePageSize])

  useEffect(() => {
    setPage((p) => Math.min(Math.max(1, p), totalPages))
  }, [totalPages])

  const getComparableValue = React.useCallback((row: T, key: string) => {
    const v = (row as Record<string, unknown>)?.[key]
    if (v === null || typeof v === 'undefined') return ''
    if (typeof v === 'number') return v
    if (typeof v === 'boolean') return v ? 1 : 0
    return String(v)
  }, [])

  const sortedRows = useMemo(() => {
    if (!sortable || !sortKey) return rows
    const copy = rows.map((r, idx) => ({ r, idx }))
    copy.sort((a, b) => {
      const av = getComparableValue(a.r, sortKey)
      const bv = getComparableValue(b.r, sortKey)

      let cmp = 0
      if (typeof av === 'number' && typeof bv === 'number') cmp = av - bv
      else cmp = String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: 'base' })

      if (cmp === 0) return a.idx - b.idx
      return sortDir === 'asc' ? cmp : -cmp
    })
    return copy.map((x) => x.r)
  }, [rows, sortable, sortKey, sortDir, getComparableValue])

  useEffect(() => {
    if (!effectivePageSize) return
    if (scrollToRowId === null || typeof scrollToRowId === 'undefined') return
    const idx = sortedRows.findIndex((r) => String(getRowId(r)) === String(scrollToRowId))
    if (idx < 0) return
    const targetPage = Math.floor(idx / effectivePageSize) + 1
    setPage((p) => (p === targetPage ? p : targetPage))
  }, [sortedRows, getRowId, scrollToRowId, effectivePageSize])

  const pagedRows = useMemo(() => {
    if (!effectivePageSize) return sortedRows
    const start = (page - 1) * effectivePageSize
    return sortedRows.slice(start, start + effectivePageSize)
  }, [sortedRows, page, effectivePageSize])

  function toggleSort(key: string) {
    if (!sortable) return
    setPage(1)
    setSortKey((prev) => {
      if (prev !== key) {
        setSortDir('asc')
        return key
      }
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
      return prev
    })
  }

  const pageButtons = useMemo(() => {
    if (!effectivePageSize) return [] as Array<number | '...'>
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)

    const items: Array<number | '...'> = []
    const first = 1
    const last = totalPages
    const left = Math.max(2, page - 1)
    const right = Math.min(totalPages - 1, page + 1)

    items.push(first)
    if (left > 2) items.push('...')
    for (let p = left; p <= right; p++) items.push(p)
    if (right < totalPages - 1) items.push('...')
    items.push(last)
    return items
  }, [effectivePageSize, totalPages, page])

  const scrollTargetSelector = useMemo(() => {
    if (scrollToRowId === null || typeof scrollToRowId === 'undefined') return null
    const raw = String(scrollToRowId)
    const escaped = raw.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
    return `tr[data-rowid="${escaped}"]`
  }, [scrollToRowId])

  useEffect(() => {
    if (!scrollTargetSelector) return
    const el = containerRef.current
    if (!el) return
    const rowEl = el.querySelector(scrollTargetSelector) as HTMLElement | null
    if (!rowEl) return
    rowEl.scrollIntoView({ behavior: scrollBehavior, block: 'nearest' })
  }, [scrollTargetSelector, pagedRows.length, scrollBehavior, page])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    el.scrollTo({ top: 0 })
  }, [page])

  return (
    <div className="w-full max-w-full min-w-0 flex flex-col rounded-xl border border-stroke bg-panel overflow-hidden">
      <div className="w-full max-w-full min-w-0 overflow-x-auto scrollbar-custom">
        <div
          ref={containerRef}
          className={`relative w-full max-w-full overflow-auto scrollbar-custom ${maxHeightClassName ?? 'max-h-[60vh]'}`.trim()}
        >
          <table className="w-full min-w-max caption-bottom text-sm border-collapse">
            <thead
              className={
                (
                  '[&_tr]:border-b ' +
                  (stickyHeader ? 'sticky top-0 z-20 shadow-sm ' : '')
                ).trim()
              }
              style={{ backgroundColor: 'var(--background-tabel)' }}
            >
              <tr
                className={
                  'transition-colors border-b border-stroke text-xs font-semibold capitalize tracking-wider ' +
                  'text-font-teks-tipis'
                }
                style={{ backgroundColor: 'var(--background-tabel)' }}
              >
              {visibleColumns.map((c) => (
                <th
                  key={c.key}
                  className={`h-10 text-left align-middle px-4 py-3 font-bold whitespace-nowrap ${c.className ?? ''}`.trim()}
                  style={{ color: 'var(--color-side-bar)' }}
                >
                  <button
                    type="button"
                    className={
                      'group inline-flex w-full items-center justify-between gap-2 whitespace-nowrap rounded-md ' +
                      'px-3 -ml-3 h-8 text-xs font-semibold transition-colors ' +
                      (sortable
                        ? 'text-font-teks-tipis hover:text-font-teks-standar hover:bg-black/[0.03] dark:hover:bg-white/[0.08] '
                        : '')
                    }
                    onClick={() => toggleSort(String(c.key))}
                    disabled={!sortable}
                    title={sortable ? t('sort') : undefined}
                  >
                    <span className="font-semibold" style={{ color: 'var(--font-teks-standar)' }}>
                      {c.label}
                    </span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className={
                        `ml-2 h-4 w-4 shrink-0 transition-colors ` +
                        (sortKey === c.key ? 'text-font-teks-standar' : 'text-font-teks-tipis group-hover:text-font-teks-standar')
                      }
                    >
                      <path
                        d="M8 7l4-4 4 4"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={sortKey === c.key ? (sortDir === 'asc' ? 1 : 0.25) : 0.65}
                      />
                      <path
                        d="M16 17l-4 4-4-4"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={sortKey === c.key ? (sortDir === 'desc' ? 1 : 0.25) : 0.65}
                      />
                    </svg>
                  </button>
                </th>
              ))}
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0" style={{ backgroundColor: 'var(--background-tabel)' }}>
            {pagedRows.map((row) => (
              <tr
                key={getRowId(row)}
                data-rowid={String(getRowId(row))}
                className={
                  'border-b transition-colors ' +
                  (onRowClick ? 'cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.06] ' : '')
                }
                style={{ borderColor: 'var(--garis-tabel-stroke-button)' }}
                onClick={(e) => {
                  if (!onRowClick) return
                  const target = e.target as HTMLElement | null
                  if (target?.closest('button,a,input,select,textarea,label')) return
                  onRowClick(row)
                }}
              >
                {visibleColumns.map((c) => (
                  <td
                    key={c.key}
                    className={`p-2 align-middle whitespace-nowrap ${c.className ?? ''}`.trim()}
                    style={{ color: 'var(--font-teks-standar)' }}
                  >
                    {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? '-')}
                  </td>
                ))}
              </tr>
            ))}

            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length || 1}
                  className="p-2 align-middle h-24 text-center text-font-teks-tipis"
                >
                  {resolvedEmptyText}
                </td>
              </tr>
            ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {enablePaginationUI ? (
        <div className="px-4 py-3 border-t border-stroke bg-panel">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="text-sm text-font-teks-standar whitespace-nowrap">{t('rows_per_page')}</div>
              <div className="relative">
                <select
                  className="h-10 pl-3 pr-9 rounded-lg border border-stroke bg-panel text-sm text-font-teks-standar focus:outline-none focus:border-[var(--color-side-bar)] appearance-none"
                  style={{ colorScheme: 'normal' }}
                  value={effectivePageSize}
                  onChange={(e) => {
                    const raw = Math.floor(Number(e.target.value))
                    const n = Number.isFinite(raw) ? raw : initialPageSize || 10
                    setPageSizeValue(n <= 0 ? 0 : Math.max(1, n))
                    setPage(1)
                  }}
                >
                  {resolvedPageSizeOptions.map((n) => (
                    <option key={n} value={n}>
                      {n === 0 ? t('all') : n}
                    </option>
                  ))}
                </select>
                <IconChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-70"
                  strokeWidth="1.8"
                />
              </div>
            </div>

            <div className="text-sm text-font-teks-standar whitespace-nowrap">
              {effectivePageSize
                ? t('page_of', { page, total: totalPages })
                : t('all_rows')}
            </div>

            {effectivePageSize ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={t('prev')}
                  title={t('prev')}
                  className="h-10 w-10 inline-flex items-center justify-center rounded-lg text-font-teks-standar disabled:opacity-40 disabled:cursor-not-allowed hover:bg-black/[0.03] dark:hover:bg-white/[0.08] transition"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <IconChevronLeft aria-hidden="true" className="w-[18px] h-[18px] opacity-80" strokeWidth="1.9" />
                </button>

                <div className="flex items-center gap-1">
                  {pageButtons.map((p, idx) =>
                    p === '...' ? (
                      <span
                        key={`dots-${idx}`}
                        className="h-10 min-w-10 px-3 inline-flex items-center justify-center text-font-teks-tipis"
                      >
                        ...
                      </span>
                    ) : (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPage(p)}
                        className={
                          'h-10 min-w-10 px-3 rounded-lg text-sm font-semibold transition ' +
                          (p === page
                            ? 'bg-sidebar text-white shadow-sm'
                            : 'text-font-teks-tipis hover:bg-black/[0.03] dark:hover:bg-white/[0.08]')
                        }
                      >
                        {p}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  aria-label={t('next')}
                  title={t('next')}
                  className="h-10 w-10 inline-flex items-center justify-center rounded-lg text-font-teks-standar disabled:opacity-40 disabled:cursor-not-allowed hover:bg-black/[0.03] dark:hover:bg-white/[0.08] transition"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <IconChevronRight aria-hidden="true" className="w-[18px] h-[18px] opacity-80" strokeWidth="1.9" />
                </button>
              </div>
            ) : (
              <div />
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default DataTable
