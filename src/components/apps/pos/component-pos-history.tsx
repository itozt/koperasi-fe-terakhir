'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { DataTable, type TableColumn, ReportPanel, Modal } from '@/components/kop-ui'
import { IconSearch, IconChevronDown } from '@/components/icons/ui'
import { exportDelimited, exportXlsx } from '@/helpers/exportTable'
import { loadPosTransactions, type PosTransaction } from '@/helpers/posTransactions'

/* ────────────────────── Helpers ────────────────────── */

function formatPrice(price: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  })
    .format(price)
    .replace('IDR', 'Rp')
}

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function endOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(23, 59, 59, 999)
  return x
}

function startOfIsoWeek(d: Date) {
  const x = startOfDay(d)
  const day = x.getDay()
  const diff = (day + 6) % 7
  x.setDate(x.getDate() - diff)
  return x
}

function startOfMonth(d: Date) {
  const x = startOfDay(d)
  x.setDate(1)
  return x
}

function startOfYear(d: Date) {
  const x = startOfDay(d)
  x.setMonth(0, 1)
  return x
}

function countInRange(rows: PosTransaction[], start: Date, end: Date) {
  return rows.filter((r) => {
    const dt = r.createdAt ? new Date(r.createdAt) : null
    if (!dt || Number.isNaN(dt.getTime())) return false
    return dt >= start && dt <= end
  }).length
}

/* ════════════════════ Component ════════════════════ */

export default function ComponentPosHistory() {
  const { t } = useTranslation()
  const [rows, setRows] = useState<PosTransaction[]>([])

  const [range, setRange] = useState<'all' | 'today' | 'week' | 'month' | 'year' | 'custom'>('all')
  const [fromDate, setFromDate] = useState<string>('')
  const [toDate, setToDate] = useState<string>('')

  const [searchInvoice, setSearchInvoice] = useState('')

  const [exportOpen, setExportOpen] = useState(false)
  const exportBtnRef = useRef<HTMLButtonElement | null>(null)
  const exportMenuRef = useRef<HTMLDivElement | null>(null)

  const [openDetail, setOpenDetail] = useState(false)
  const [selected, setSelected] = useState<PosTransaction | null>(null)

  useEffect(() => {
    setRows(loadPosTransactions())
  }, [])

  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      if (!exportOpen) return
      const targ = e.target as Node
      if (exportBtnRef.current?.contains(targ)) return
      if (exportMenuRef.current?.contains(targ)) return
      setExportOpen(false)
    }
    document.addEventListener('mousedown', onDocMouseDown)
    return () => document.removeEventListener('mousedown', onDocMouseDown)
  }, [exportOpen])

  const now = new Date()
  const todayStart = startOfDay(now)
  const weekStart = startOfIsoWeek(now)
  const monthStart = startOfMonth(now)
  const yearStart = startOfYear(now)

  const filtered = useMemo(() => {
    const all = rows
    if (range === 'all') return all

    let start: Date | null = null
    let end: Date | null = null
    const n = new Date()

    if (range === 'today') {
      start = startOfDay(n)
      end = endOfDay(n)
    } else if (range === 'week') {
      start = startOfIsoWeek(n)
      end = endOfDay(n)
    } else if (range === 'month') {
      start = startOfMonth(n)
      end = endOfDay(n)
    } else if (range === 'year') {
      start = startOfYear(n)
      end = endOfDay(n)
    } else if (range === 'custom') {
      if (fromDate) start = startOfDay(new Date(fromDate))
      if (toDate) end = endOfDay(new Date(toDate))
    }

    return all.filter((r) => {
      const dt = r.createdAt ? new Date(r.createdAt) : null
      if (!dt || Number.isNaN(dt.getTime())) return false
      if (start && dt < start) return false
      if (end && dt > end) return false
      return true
    })
  }, [fromDate, rows, range, toDate])

  const visibleRows = useMemo(() => {
    const q = searchInvoice.trim().toLowerCase()
    if (!q) return filtered
    return filtered.filter((r) => String(r.invoiceNumber ?? '').toLowerCase().includes(q))
  }, [filtered, searchInvoice])

  type TxRow = {
    id: string
    invoiceNumber: string
    dateMs: number
    timeMs: number
    dateLabel: string
    timeLabel: string
    cashierName: string
    paymentMethod: string
    subtotal: number
    discount: number
    tax: number
    total: number
  }

  const tableRows = useMemo<TxRow[]>(() => {
    return visibleRows.map((r) => {
      const dt = r.createdAt ? new Date(r.createdAt) : null
      const ms = dt && !Number.isNaN(dt.getTime()) ? dt.getTime() : 0
      const dateLabel = dt && ms ? dt.toLocaleDateString('id-ID') : '-'
      const timeLabel = dt && ms ? dt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-'
      return {
        id: String(r.id ?? r.invoiceNumber ?? ms),
        invoiceNumber: String(r.invoiceNumber ?? ''),
        dateMs: ms,
        timeMs: ms,
        dateLabel,
        timeLabel,
        cashierName: String(r.cashierName ?? '-'),
        paymentMethod: String(r.paymentMethod ?? '-'),
        subtotal: Number(r.subtotal ?? 0),
        discount: Number(r.discount ?? 0),
        tax: Number(r.tax ?? 0),
        total: Number(r.total ?? 0),
      }
    })
  }, [visibleRows])

  const columns: Array<TableColumn<TxRow>> = useMemo(
    () => [
      { key: 'invoiceNumber', label: t('invoice_number', 'No. Faktur'), className: 'min-w-[180px]' },
      {
        key: 'dateMs',
        label: t('date', 'Tanggal'),
        className: 'min-w-[120px]',
        render: (r) => <span className="tabular-nums">{r.dateLabel}</span>,
      },
      {
        key: 'timeMs',
        label: t('time', 'Waktu'),
        className: 'min-w-[90px]',
        render: (r) => <span className="tabular-nums">{r.timeLabel}</span>,
      },
      { key: 'cashierName', label: t('cashier_name', 'Nama Kasir'), className: 'min-w-[160px]' },
      {
        key: 'paymentMethod',
        label: t('method', 'Metode'),
        className: 'min-w-[110px]',
        render: (r) => <span className="capitalize">{r.paymentMethod}</span>,
      },
      {
        key: 'subtotal',
        label: t('subtotal', 'Subtotal'),
        className: 'min-w-[120px] text-right',
        render: (r) => <span className="tabular-nums">{formatPrice(r.subtotal)}</span>,
      },
      {
        key: 'discount',
        label: t('discount', 'Diskon'),
        className: 'min-w-[110px] text-right',
        render: (r) => <span className="tabular-nums">{formatPrice(r.discount)}</span>,
      },
      {
        key: 'tax',
        label: t('tax', 'Pajak'),
        className: 'min-w-[100px] text-right',
        render: (r) => <span className="tabular-nums">{formatPrice(r.tax)}</span>,
      },
      {
        key: 'total',
        label: t('total', 'Total'),
        className: 'min-w-[120px] text-right',
        render: (r) => <span className="tabular-nums font-semibold">{formatPrice(r.total)}</span>,
      },
    ],
    [t]
  )

  const visibleKeys = useMemo(() => columns.map((c) => c.key), [columns])

  const reportToday = countInRange(rows, todayStart, endOfDay(new Date()))
  const reportWeek = countInRange(rows, weekStart, endOfDay(new Date()))
  const reportMonth = countInRange(rows, monthStart, endOfDay(new Date()))
  const reportYear = countInRange(rows, yearStart, endOfDay(new Date()))
  const reportAll = rows.length

  async function download(format: 'xlsx' | 'csv' | 'tsv') {
    const headers = [
      t('invoice_number', 'No. Faktur'),
      t('date', 'Tanggal'),
      t('time', 'Waktu'),
      t('cashier_name', 'Nama Kasir'),
      t('method', 'Metode'),
      t('subtotal', 'Subtotal'),
      t('discount', 'Diskon'),
      t('tax', 'Pajak'),
      t('total', 'Total'),
    ]
    const rowsOut = visibleRows.map((r) => {
      const dt = r.createdAt ? new Date(r.createdAt) : null
      const tanggal = dt && !Number.isNaN(dt.getTime()) ? dt.toLocaleDateString('id-ID') : '-'
      const waktu =
        dt && !Number.isNaN(dt.getTime())
          ? dt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
          : '-'
      return [r.invoiceNumber, tanggal, waktu, r.cashierName, r.paymentMethod, r.subtotal, r.discount, r.tax, r.total]
    })

    if (format === 'xlsx') {
      await exportXlsx('riwayat-transaksi', headers, rowsOut)
    } else {
      exportDelimited(format, 'riwayat-transaksi', headers, rowsOut)
    }
  }

  /* ════════════════════ Render ════════════════════ */

  return (
    <div className="p-2 md:p-3 space-y-2">
      <ReportPanel
        title={t('report_of_transaction_history', 'Laporan Riwayat Transaksi')}
        items={[
          { label: t('today', 'Hari Ini'), value: String(reportToday), color: 'var(--subjudul-laporan-blue)' },
          { label: t('this_week', 'Minggu Ini'), value: String(reportWeek), color: 'var(--subjudul-laporan-green)' },
          { label: t('this_month', 'Bulan Ini'), value: String(reportMonth), color: 'var(--subjudul-laporan-orange)' },
          { label: t('this_year', 'Tahun Ini'), value: String(reportYear), color: 'var(--subjudul-laporan-red)' },
          { label: t('all', 'Semua'), value: String(reportAll), color: 'var(--subjudul-laporan-purple)' },
        ]}
      />

      <div className="bg-panel border border-stroke rounded-xl p-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="text-lg font-semibold text-font-teks-tebal whitespace-nowrap tracking-tight">
            {t('list_of_transaction_history', 'Daftar Riwayat Transaksi')}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* search */}
            <div className="relative">
              <input
                type="text"
                value={searchInvoice}
                onChange={(e) => setSearchInvoice(e.target.value)}
                className="h-9 w-[240px] max-w-full text-xs px-3 rounded-lg border border-stroke bg-transparent text-font-teks-standar placeholder:text-font-teks-tipis/70 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--true-bool)] focus:border-transparent"
                placeholder={t('search_invoice', 'Cari faktur...')}
                aria-label="Cari faktur"
              />
              <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-font-teks-tipis">
                <IconSearch className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>

            {/* export dropdown */}
            <div className="relative z-50">
              <button
                ref={exportBtnRef}
                type="button"
                className="text-xs px-3 py-2 rounded-lg bg-panel border border-stroke hover:bg-black/[0.03] dark:hover:bg-white/[0.06] inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--true-bool)]"
                onClick={() => setExportOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={exportOpen}
              >
                {t('download_data', 'Unduh Data')}
                <IconChevronDown className={'w-4 h-4 text-font-teks-tipis transition-transform ' + (exportOpen ? 'rotate-180' : '')} aria-hidden="true" />
              </button>

              {exportOpen ? (
                <div
                  ref={exportMenuRef}
                  className="absolute right-0 mt-2 w-44 bg-panel border border-stroke rounded-xl shadow-[0_18px_40px_rgba(2,6,23,0.12)] overflow-hidden z-[60]"
                  role="menu"
                >
                  {(
                    [
                      { key: 'xlsx', label: t('download_excel', 'Unduh Excel') },
                      { key: 'csv', label: t('download_csv', 'Unduh CSV') },
                      { key: 'tsv', label: t('download_tsv', 'Unduh TSV') },
                    ] as Array<{ key: 'xlsx' | 'csv' | 'tsv'; label: string }>
                  ).map((o) => (
                    <button
                      key={o.key}
                      type="button"
                      className="w-full text-left px-3 py-2 text-xs text-font-teks-standar hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition-colors duration-150"
                      role="menuitem"
                      onClick={async () => {
                        setExportOpen(false)
                        await download(o.key)
                      }}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Range filters */}
        <div className="mt-2 flex items-center gap-2 flex-wrap">
          {(
            [
              { key: 'all', label: t('all', 'Semua') },
              { key: 'today', label: t('today', 'Hari Ini') },
              { key: 'week', label: t('this_week', 'Minggu Ini') },
              { key: 'month', label: t('this_month', 'Bulan Ini') },
              { key: 'year', label: t('this_year', 'Tahun Ini') },
              { key: 'custom', label: t('range', 'Rentang') },
            ] as Array<{ key: typeof range; label: string }>
          ).map((b) => {
            const active = range === b.key
            const isCustom = b.key === 'custom'
            return (
              <React.Fragment key={b.key}>
                <button
                  type="button"
                  onClick={() => setRange(b.key)}
                  className={
                    'text-xs px-2.5 py-1.5 rounded-lg border transition-colors ' +
                    (active
                      ? 'bg-[var(--true-bool)] text-white border-transparent shadow-sm'
                      : 'border-stroke hover:bg-black/[0.03] dark:hover:bg-white/[0.06]')
                  }
                >
                  {b.label}
                </button>

                {isCustom && range === 'custom' ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="h-9 text-xs px-2.5 rounded-lg border border-stroke bg-transparent text-font-teks-standar transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--true-bool)] focus:border-transparent"
                      aria-label="Dari tanggal"
                    />
                    <span className="text-xs text-font-teks-tipis">{t('until', 'sampai')}</span>
                    <input
                      type="date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      className="h-9 text-xs px-2.5 rounded-lg border border-stroke bg-transparent text-font-teks-standar transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--true-bool)] focus:border-transparent"
                      aria-label="Sampai tanggal"
                    />
                  </div>
                ) : null}
              </React.Fragment>
            )
          })}
        </div>

        {/* Data table */}
        <div className="mt-3">
          <DataTable
            columns={columns}
            visibleKeys={visibleKeys}
            rows={tableRows}
            getRowId={(r) => r.id}
            stickyHeader
            maxHeightClassName="max-h-[60vh]"
            pageSize={10}
            pageSizeOptions={[10, 20, 50, 0]}
            defaultSortKey="dateMs"
            defaultSortDir="desc"
            onRowClick={(row) => {
              const found = visibleRows.find((x) => String(x.id) === String(row.id) || String(x.invoiceNumber) === String(row.invoiceNumber))
              setSelected(found ?? null)
              setOpenDetail(Boolean(found))
            }}
          />
        </div>
      </div>

      {/* Detail Modal */}
      <Modal
        open={openDetail && Boolean(selected)}
        title={t('transaction_detail', 'Detail Transaksi')}
        onClose={() => setOpenDetail(false)}
        widthClassName="max-w-5xl"
        footer={
          <button
            type="button"
            onClick={() => setOpenDetail(false)}
            className="h-10 px-10 rounded-lg bg-sidebar text-white font-semibold shadow-sm hover:brightness-110 transition"
          >
            {t('back', 'Kembali')}
          </button>
        }
        footerClassName="justify-center"
      >
        {selected ? (
          <div>
            {(() => {
              const dt = selected.createdAt ? new Date(selected.createdAt) : null
              const ms = dt && !Number.isNaN(dt.getTime()) ? dt.getTime() : 0
              const tanggal = dt && ms ? dt.toLocaleDateString('id-ID') : '-'
              const waktu = dt && ms ? dt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-'
              return (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  <div className="border border-stroke rounded-xl p-3">
                    <div className="text-sm font-semibold text-font-teks-tebal mb-2">{t('transaction_info', 'Info Transaksi')}</div>
                    <div className="grid grid-cols-2 gap-y-1.5 text-xs">
                      <div className="text-font-teks-tipis">{t('date', 'Tanggal')}</div>
                      <div className="text-right text-font-teks-tebal tabular-nums">{tanggal}</div>

                      <div className="text-font-teks-tipis">{t('time', 'Waktu')}</div>
                      <div className="text-right text-font-teks-tebal tabular-nums">{waktu}</div>

                      <div className="text-font-teks-tipis">{t('cashier_name', 'Nama Kasir')}</div>
                      <div className="text-right text-font-teks-tebal">{selected.cashierName || '-'}</div>

                      <div className="text-font-teks-tipis">{t('invoice_number', 'No. Faktur')}</div>
                      <div className="text-right text-font-teks-tebal tabular-nums">{selected.invoiceNumber}</div>

                      <div className="text-font-teks-tipis">{t('payment_method', 'Metode Pembayaran')}</div>
                      <div className="text-right text-font-teks-tebal capitalize">{selected.paymentMethod}</div>

                      <div className="text-font-teks-tipis">{t('subtotal', 'Subtotal')}</div>
                      <div className="text-right text-font-teks-tebal tabular-nums">{formatPrice(selected.subtotal)}</div>

                      <div className="text-font-teks-tipis">{t('discount', 'Diskon')}</div>
                      <div className="text-right text-font-teks-tebal tabular-nums">{formatPrice(selected.discount)}</div>

                      <div className="text-font-teks-tipis">{t('total', 'Total')}</div>
                      <div className="text-right text-font-teks-tebal tabular-nums">{formatPrice(selected.total)}</div>

                      <div className="text-font-teks-tipis">{t('payment_cash', 'Tunai')}</div>
                      <div className="text-right text-font-teks-tebal tabular-nums">{formatPrice(selected.paid)}</div>

                      <div className="text-font-teks-tipis">{t('change_money', 'Uang Kembalian')}</div>
                      <div className="text-right text-font-teks-tebal tabular-nums">{formatPrice(selected.change)}</div>
                    </div>
                  </div>

                  <div className="border border-stroke rounded-xl overflow-hidden">
                    <div className="px-3 py-2 bg-black/[0.02] dark:bg-white/[0.04] text-sm font-semibold text-font-teks-tebal">
                      {t('items_list', 'Daftar Item')}
                    </div>
                    <div className="max-h-[360px] overflow-y-auto overflow-x-hidden">
                      <table className="w-full table-fixed text-[11px]">
                        <thead>
                          <tr className="text-left text-[10px] text-font-teks-tipis border-b border-stroke">
                            <th className="py-1.5 px-2 w-[92px]">{t('barcode', 'Barcode')}</th>
                            <th className="py-1.5 px-2">{t('name', 'Nama')}</th>
                            <th className="py-1.5 px-2 w-[66px] text-right">{t('qty', 'Qty')}</th>
                            <th className="py-1.5 px-2 w-[100px] text-right">{t('price', 'Harga')}</th>
                            <th className="py-1.5 px-2 w-[110px] text-right">{t('total', 'Total')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selected.lines.map((l) => (
                            <tr key={String(l.id) + l.sku} className="border-b border-stroke/60 last:border-b-0">
                              <td className="py-1.5 px-2 text-font-teks-tipis tabular-nums truncate" title={l.sku}>
                                {l.sku}
                              </td>
                              <td className="py-1.5 px-2 text-font-teks-standar font-semibold truncate" title={l.name}>
                                {l.name}
                              </td>
                              <td className="py-1.5 px-2 text-right tabular-nums whitespace-nowrap">{l.quantity}</td>
                              <td className="py-1.5 px-2 text-right tabular-nums whitespace-nowrap">{formatPrice(l.price)}</td>
                              <td className="py-1.5 px-2 text-right tabular-nums font-semibold whitespace-nowrap">
                                {formatPrice(l.price * l.quantity)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )
            })()}
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
