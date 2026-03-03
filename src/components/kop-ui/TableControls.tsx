'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { IconFilter, IconChevronDown } from '../icons'

export type ControlColumn = { key: string; label: string }

type Props = {
  columns: ControlColumn[]
  visibleKeys: string[]
  onVisibleKeysChange: (keys: string[]) => void
  query: string
  onQueryChange: (v: string) => void
  searchKey: string
  onSearchKeyChange: (key: string) => void
  hideFilter?: boolean
  compact?: boolean
  noWrap?: boolean
  className?: string
  trailing?: React.ReactNode
  searchPlaceholder?: string
  searchInputClassName?: string
}

export default function TableControls({
  columns,
  visibleKeys,
  onVisibleKeysChange,
  query,
  onQueryChange,
  searchKey,
  onSearchKeyChange,
  hideFilter = true,
  compact = false,
  noWrap = false,
  className,
  trailing,
  searchPlaceholder = 'Cari...',
  searchInputClassName = 'form-control w-72',
}: Props) {
  const { t } = useTranslation()
  const filterWrapRef = useRef<HTMLDivElement | null>(null)
  const attrWrapRef = useRef<HTMLDivElement | null>(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const [attrOpen, setAttrOpen] = useState(false)
  const [draftVisibleKeys, setDraftVisibleKeys] = useState<string[]>(visibleKeys)

  const allKeys = useMemo(() => columns.map((c) => c.key), [columns])
  const allSelectedDraft = useMemo(
    () => draftVisibleKeys.length === allKeys.length,
    [draftVisibleKeys.length, allKeys.length]
  )

  const selectedAttributeLabel = useMemo(() => {
    if (!searchKey) return t('all')
    return searchKey
  }, [searchKey, t])

  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      if (!filterOpen && !attrOpen) return
      const target = e.target as Node

      if (!hideFilter && filterOpen) {
        const el = filterWrapRef.current
        if (el && !el.contains(target)) setFilterOpen(false)
      }

      if (attrOpen) {
        const el = attrWrapRef.current
        if (el && !el.contains(target)) setAttrOpen(false)
      }
    }

    document.addEventListener('mousedown', onDocMouseDown)
    return () => document.removeEventListener('mousedown', onDocMouseDown)
  }, [filterOpen, attrOpen, hideFilter])

  useEffect(() => {
    if (!filterOpen) return
    setDraftVisibleKeys(visibleKeys)
  }, [filterOpen, visibleKeys])

  function applyColumns() {
    const next = allKeys.filter((k) => draftVisibleKeys.includes(k))
    onVisibleKeysChange(next.length ? next : visibleKeys)
    setFilterOpen(false)
  }

  function toggleDraftKey(key: string) {
    setDraftVisibleKeys((prev) => {
      const set = new Set(prev)
      if (set.has(key)) set.delete(key)
      else set.add(key)
      const next = allKeys.filter((k) => set.has(k))
      return next.length ? next : prev
    })
  }

  function setDraftAll() {
    setDraftVisibleKeys(allKeys)
  }

  return (
    <div
      className={
        (
          compact
            ? `flex ${noWrap ? 'flex-nowrap' : 'flex-wrap'} items-center justify-end gap-3 w-full xl:w-auto`
            : `flex ${noWrap ? 'flex-nowrap' : 'flex-wrap'} items-center justify-between gap-3 w-full`
        ) + (className ? ` ${className}` : '')
      }
    >
      <div className={compact ? 'flex flex-wrap items-center gap-3' : 'flex flex-wrap items-center gap-3'}>
        {!hideFilter ? (
          <div ref={filterWrapRef} className="relative">
            <button
              type="button"
              className="kop-btn kop-btn-ghost select-none"
              aria-haspopup="menu"
              aria-expanded={filterOpen}
              onClick={() => {
                setFilterOpen((v) => !v)
                setAttrOpen(false)
              }}
            >
              <span className="inline-flex items-center gap-2">
                <IconFilter className="w-4 h-4 opacity-90" strokeWidth="1.8" aria-hidden="true" />
                <span>{t('filter')}</span>
              </span>
            </button>

            {filterOpen ? (
              <div className="absolute left-0 mt-2 w-72 rounded-xl border border-stroke bg-panel shadow-xl p-3 z-20">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="text-sm font-semibold text-font-teks-tebal">{t('columns_shown')}</div>
                  <button type="button" className="kop-btn kop-btn-primary px-3 py-2 text-xs" onClick={applyColumns}>
                    {t('apply')}
                  </button>
                </div>

                <div className="max-h-64 overflow-auto pr-1">
                  <label className="flex items-center gap-2 py-1 text-sm text-font-teks-standar">
                    <input type="checkbox" checked={allSelectedDraft} onChange={setDraftAll} />
                    <span className="font-semibold">{t('all')}</span>
                  </label>
                  <div className="my-2 border-t border-stroke" />

                  {columns.map((c) => (
                    <label key={c.key} className="flex items-center gap-2 py-1 text-sm text-font-teks-standar">
                      <input type="checkbox" checked={draftVisibleKeys.includes(c.key)} onChange={() => toggleDraftKey(c.key)} />
                      <span>{c.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex items-center gap-2">
          <input
            className={searchInputClassName}
            placeholder={searchPlaceholder === 'Cari...' ? t('search') : searchPlaceholder}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
          />

          <div ref={attrWrapRef} className="relative">
            <button
              type="button"
              className="kop-btn kop-btn-ghost select-none"
              aria-haspopup="menu"
              aria-expanded={attrOpen}
              onClick={() => {
                setAttrOpen((v) => !v)
                setFilterOpen(false)
              }}
            >
              <span className="inline-flex items-center gap-2">
                <span className="truncate max-w-[140px]">{selectedAttributeLabel}</span>
                <IconChevronDown
                  aria-hidden="true"
                  className={`w-4 h-4 transition-transform ${attrOpen ? 'rotate-180' : ''} opacity-90`}
                  strokeWidth="1.8"
                />
              </span>
            </button>

            {attrOpen ? (
              <div className="absolute left-0 mt-2 w-72 rounded-xl border border-stroke bg-panel shadow-xl p-3 z-20">
                <div className="text-sm font-semibold text-font-teks-tebal mb-2">{t('search_by')}</div>
                <select
                  className="form-control"
                  value={searchKey}
                  onChange={(e) => {
                    onSearchKeyChange(e.target.value)
                    setAttrOpen(false)
                  }}
                >
                  <option value="">{t('all')}</option>
                  {columns.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <div className="text-xs text-font-teks-tipis mt-2">{t('search_hint')}</div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {trailing ? <div className={compact ? 'flex items-center gap-2 flex-wrap' : 'flex items-center gap-2'}>{trailing}</div> : null}
    </div>
  )
}
