'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { IconDownload, IconChevronDown } from '../icons'
import { exportDelimited, exportXlsx, type ExportFormat } from '../../helpers/exportTable'

type Option = {
  key: ExportFormat
  label: string
}

type Props = {
  filenameBase: string
  headers: string[]
  rows: Array<Array<unknown>>
  disabled?: boolean
  buttonClassName?: string
}

export default function DownloadDropdown({
  filenameBase,
  headers,
  rows,
  disabled = false,
  buttonClassName = 'kop-btn kop-btn-ghost',
}: Props) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<ExportFormat | null>(null)
  const wrapRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    function onDocMouseDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDocMouseDown)
    return () => document.removeEventListener('mousedown', onDocMouseDown)
  }, [open])

  const options = useMemo<Option[]>(
    () => [
      { key: 'csv', label: t('download_csv') },
      { key: 'tsv', label: t('download_tsv') },
      { key: 'xlsx', label: t('download_excel') },
    ],
    [t]
  )

  async function doExport(fmt: ExportFormat) {
    if (disabled || busy) return
    setBusy(fmt)
    try {
      if (fmt === 'xlsx') {
        await exportXlsx(filenameBase, headers, rows)
      } else {
        exportDelimited(fmt, filenameBase, headers, rows)
      }
      setOpen(false)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        className={`${buttonClassName} select-none`.trim()}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        disabled={disabled}
        title={t('download_data')}
      >
        <span className="inline-flex items-center gap-2">
          <IconDownload className="w-[18px] h-[18px] opacity-90" strokeWidth="1.8" aria-hidden="true" />
          <span>{t('download_data')}</span>
          <IconChevronDown
            aria-hidden="true"
            className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''} opacity-90`}
            strokeWidth="1.8"
          />
        </span>
      </button>

      {open ? (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-stroke bg-panel shadow-xl p-1.5 z-30">
          {options.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => void doExport(opt.key)}
              className={
                'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ' +
                (busy === opt.key
                  ? 'opacity-60 cursor-wait bg-sidebar/10 text-sidebar'
                  : 'text-font-teks-standar hover:bg-black/[0.04] dark:hover:bg-white/[0.08]')
              }
              disabled={disabled || Boolean(busy)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
