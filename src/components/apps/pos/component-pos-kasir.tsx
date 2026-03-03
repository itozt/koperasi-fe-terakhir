'use client'

import Image from 'next/image'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'

import {
  IconCash,
  IconCard,
  IconTransfer,
  IconQris,
  IconPaymentWallet,
  IconShoppingCartEmpty,
} from '@/components/icons/pos'
import {
  IconSortUpDown,
  IconChevronDown,
  IconCheck,
  IconSearch,
  IconPlus,
  IconX,
  IconTrash,
  IconMinus,
} from '@/components/icons/ui'

import { posApi } from '@/lib/pos/api'
import type { Item as PosItem, Category as PosCategory, StockInfo } from '@/types/pos/api'
import { savePosTransaction } from '@/helpers/posTransactions'

/* ────────────────────── Types ────────────────────── */

type PaymentMethod = 'tunai' | 'kartu' | 'transfer' | 'qris'
type SortKey = 'terlaris' | 'terbaru' | 'hargaTertinggi' | 'hargaTerendah' | 'az' | 'za'

type CartItem = {
  id: number
  name: string
  price: number
  quantity: number
  sku: string
}

/* ────────────────────── Helpers ────────────────────── */

function PaymentMethodIcon({ method }: { method: PaymentMethod }) {
  const cls = 'w-3.5 h-3.5'
  switch (method) {
    case 'tunai':
      return <IconCash className={cls} aria-hidden="true" />
    case 'kartu':
      return <IconCard className={cls} aria-hidden="true" />
    case 'transfer':
      return <IconTransfer className={cls} aria-hidden="true" />
    case 'qris':
      return <IconQris className={cls} aria-hidden="true" />
  }
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  })
    .format(price)
    .replace('IDR', 'Rp')
}

function safeText(v: unknown) {
  if (v === null || typeof v === 'undefined') return ''
  return String(v)
}

function getCashierName() {
  if (typeof window === 'undefined') return '-'
  try {
    const keys = ['koperasi.user.name', 'user.name', 'username', 'name']
    for (const k of keys) {
      const v = localStorage.getItem(k)
      if (v) return v
    }
  } catch {
    // ignore
  }
  return '-'
}

function generateInvoiceNumber() {
  return `KPTH${Date.now().toString().slice(-10)}`
}

function getSalesCountsKey() {
  return 'koperasi.pos.bestSellerCounts.v1'
}

function loadSalesCounts(): Record<string, number> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(getSalesCountsKey())
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, number>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function saveSalesCounts(next: Record<string, number>) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(getSalesCountsKey(), JSON.stringify(next))
  } catch {
    // ignore
  }
}

/* ────────────── Dummy Data Fallback ────────────── */

function makeDummyCategories(count = 10): PosCategory[] {
  const names = ['Makanan Ringan', 'Minuman', 'Sembako', 'Bumbu Dapur', 'Peralatan', 'Frozen Food', 'Susu & Olahan', 'Roti & Kue', 'Perlengkapan Mandi', 'Alat Tulis']
  const rows: PosCategory[] = []
  for (let i = 1; i <= count; i++) {
    rows.push({
      pkid: i,
      name: names[(i - 1) % names.length],
      code: `CAT-${String(i).padStart(3, '0')}`,
    })
  }
  return rows
}

function makeDummyItems(count = 40): PosItem[] {
  const names = [
    'Indomie Goreng', 'Teh Botol Sosro', 'Beras Premium 5kg', 'Gula Pasir 1kg', 'Minyak Goreng 2L',
    'Kecap Manis ABC', 'Susu Ultra 1L', 'Roti Tawar Sari Roti', 'Sabun Mandi Lux', 'Pensil 2B',
    'Chitato Sapi Panggang', 'Aqua 600ml', 'Tepung Terigu 1kg', 'Garam Halus 500g', 'Sapu Ijuk',
    'Nugget Fiesta 500g', 'Keju Kraft Singles', 'Biskuit Roma Kelapa', 'Shampo Pantene', 'Buku Tulis 80 Hal',
    'Pocky Strawberry', 'Coca Cola 390ml', 'Kopi Kapal Api', 'Lada Putih Bubuk', 'Ember Plastik 15L',
    'Sosis So Nice', 'Yoghurt Cimory', 'Donat Indomaret', 'Pasta Gigi Pepsodent', 'Pulpen Pilot',
    'Oreo Original', 'Sprite 390ml', 'Mie Sedaap Goreng', 'Bawang Goreng 100g', 'Lap Pel Kain',
    'Bakso Sapi 500g', 'Mentega Blueband', 'Croissant Coklat', 'Sabun Cuci Rinso', 'Lem UHU',
  ]
  const rows: PosItem[] = []
  for (let i = 1; i <= count; i++) {
    rows.push({
      pkid: i,
      code: `ITM-${String(i).padStart(5, '0')}`,
      name: names[(i - 1) % names.length],
      selling_price: 5000 + Math.floor(Math.random() * 45000),
      item_category_pkid: ((i - 1) % 10) + 1,
    })
  }
  return rows
}

/* ════════════════════ Component ════════════════════ */

export default function ComponentPosKasir() {
  const { t } = useTranslation()

  const today = useMemo(() => new Date().toISOString().slice(0, 10), [])
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [cashierName, setCashierName] = useState('-')

  /* ── Toast ── */
  const toastTimerRef = useRef<number | null>(null)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  function showToast(type: 'success' | 'error', message: string) {
    setToast({ type, message })
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400)
  }

  useEffect(() => {
    setInvoiceNumber(generateInvoiceNumber())
    setCashierName(getCashierName())
  }, [])

  /* ── Data loading via posApi ── */
  const [categories, setCategories] = useState<PosCategory[]>([])
  const [products, setProducts] = useState<PosItem[]>([])

  useEffect(() => {
    async function load() {
      try {
        const [cats, items] = await Promise.all([posApi.getCategories(), posApi.getItems()])
        setCategories(cats.length ? cats : makeDummyCategories(10))
        setProducts(items.length ? items : makeDummyItems(40))
      } catch {
        setCategories(makeDummyCategories(10))
        setProducts(makeDummyItems(40))
      }
    }
    load()
  }, [])

  /* ── Stock data ── */
  const [stockMap, setStockMap] = useState<Map<number, StockInfo>>(new Map())

  useEffect(() => {
    if (products.length === 0) return
    let cancelled = false

    async function loadStocks() {
      const map = new Map<number, StockInfo>()
      const BATCH = 10
      for (let i = 0; i < products.length; i += BATCH) {
        if (cancelled) return
        const batch = products.slice(i, i + BATCH)
        const results = await Promise.allSettled(
          batch.map(p => posApi.getItemStock(p.id ?? p.pkid))
        )
        for (const r of results) {
          if (r.status === 'fulfilled' && r.value) {
            map.set(r.value.item_id, r.value)
          }
        }
      }
      if (!cancelled) setStockMap(map)
    }
    loadStocks()
    return () => { cancelled = true }
  }, [products])

  const categoryNameById = useMemo(() => {
    const map = new Map<number, string>()
    for (const c of categories) map.set(c.id ?? c.pkid, c.name)
    return map
  }, [categories])

  /* ── Filter / Sort state ── */
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all')
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false)
  const categoryDropdownRef = useRef<HTMLDivElement | null>(null)
  const [query, setQuery] = useState('')

  const [sortKey, setSortKey] = useState<SortKey>('terbaru')
  const [sortOpen, setSortOpen] = useState(false)
  const sortBtnRef = useRef<HTMLButtonElement | null>(null)
  const sortMenuRef = useRef<HTMLDivElement | null>(null)

  const invoiceListRef = useRef<HTMLDivElement | null>(null)
  const [salesVersion, setSalesVersion] = useState(0)

  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      const targ = e.target as Node
      if (sortOpen) {
        if (!sortBtnRef.current?.contains(targ) && !sortMenuRef.current?.contains(targ)) {
          setSortOpen(false)
        }
      }
      if (categoryDropdownOpen) {
        if (!categoryDropdownRef.current?.contains(targ)) {
          setCategoryDropdownOpen(false)
        }
      }
    }
    document.addEventListener('mousedown', onDocMouseDown)
    return () => document.removeEventListener('mousedown', onDocMouseDown)
  }, [sortOpen, categoryDropdownOpen])

  /* ── Filtered & sorted products ── */
  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => {
      const pCatId = p.item_category_pkid ?? 0
      if (selectedCategoryId !== 'all' && pCatId !== selectedCategoryId) return false
      if (!q) return true
      const hay = `${safeText(p.name)} ${safeText(p.code)}`.toLowerCase()
      return hay.includes(q)
    })
  }, [products, query, selectedCategoryId])

  const bestSellerCounts = useMemo(() => {
    void salesVersion
    return loadSalesCounts()
  }, [salesVersion])

  const sortedProducts = useMemo(() => {
    const base = [...filteredProducts]
    const nameAsc = (a: PosItem, b: PosItem) => safeText(a.name).localeCompare(safeText(b.name), 'id-ID')
    const getId = (it: PosItem) => it.id ?? it.pkid
    const getCount = (it: PosItem) => bestSellerCounts[String(getId(it))] ?? 0

    switch (sortKey) {
      case 'terlaris':
        base.sort((a, b) => getCount(b) - getCount(a) || nameAsc(a, b))
        break
      case 'terbaru':
        base.sort((a, b) => getId(b) - getId(a))
        break
      case 'hargaTertinggi':
        base.sort((a, b) => (b.selling_price ?? 0) - (a.selling_price ?? 0) || nameAsc(a, b))
        break
      case 'hargaTerendah':
        base.sort((a, b) => (a.selling_price ?? 0) - (b.selling_price ?? 0) || nameAsc(a, b))
        break
      case 'az':
        base.sort((a, b) => nameAsc(a, b))
        break
      case 'za':
        base.sort((a, b) => nameAsc(b, a))
        break
    }
    return base
  }, [filteredProducts, sortKey, bestSellerCounts])

  /* ── Cart ── */
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('tunai')

  useEffect(() => {
    if (!invoiceListRef.current) return
    const el = invoiceListRef.current
    const raf = window.requestAnimationFrame(() => {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    })
    return () => window.cancelAnimationFrame(raf)
  }, [cartItems.length])

  const subtotal = useMemo(() => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0), [cartItems])
  const discount = 0
  const tax = 0
  const total = Math.max(0, subtotal - discount + tax)

  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [paymentStage, setPaymentStage] = useState<'form' | 'processing' | 'receipt'>('form')
  const [cashPaid, setCashPaid] = useState<number>(0)
  const [cashPaidText, setCashPaidText] = useState<string>('')
  const [paymentError, setPaymentError] = useState<string>('')

  const paidAmount = useMemo(() => (paymentMethod === 'tunai' ? cashPaid : total), [cashPaid, paymentMethod, total])
  const changeAmount = useMemo(() => Math.max(0, paidAmount - total), [paidAmount, total])

  /* ── Cart actions ── */
  function addToCart(p: PosItem) {
    const id = p.id ?? p.pkid
    const name = p.name
    const price = p.selling_price ?? 0
    const sku = p.code

    setCartItems((prev) => {
      const existing = prev.find((it) => it.id === id)
      if (existing) {
        return prev.map((it) => (it.id === id ? { ...it, quantity: it.quantity + 1 } : it))
      }
      return [...prev, { id, name, price, quantity: 1, sku }]
    })
  }

  function updateQuantity(id: number, quantity: number) {
    if (quantity <= 0) {
      removeFromCart(id)
      return
    }
    setCartItems((prev) => prev.map((it) => (it.id === id ? { ...it, quantity } : it)))
  }

  function removeFromCart(id: number) {
    setCartItems((prev) => prev.filter((it) => it.id !== id))
  }

  function clearCart() {
    setCartItems([])
    setInvoiceNumber(generateInvoiceNumber())
  }

  function bumpBestSellerCounts(lines: CartItem[]) {
    if (typeof window === 'undefined') return
    const next = { ...loadSalesCounts() }
    for (const l of lines) {
      const key = String(l.id)
      next[key] = (next[key] ?? 0) + (l.quantity ?? 0)
    }
    saveSalesCounts(next)
    setSalesVersion((v) => v + 1)
  }

  function openPayment() {
    setPaymentError('')
    setPaymentStage('form')
    setCashPaid(0)
    setCashPaidText('')
    setShowPaymentModal(true)
  }

  async function onPay() {
    setPaymentError('')
    if (cartItems.length === 0) return
    if (paymentMethod === 'tunai' && cashPaid < total) {
      setPaymentError(t('pos_cash_less_than_total', 'Jumlah tunai kurang dari total'))
      return
    }

    setPaymentStage('processing')
    const transactionId =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto ? (crypto.randomUUID as () => string)() : invoiceNumber

    const saved = savePosTransaction({
      id: transactionId,
      createdAt: new Date().toISOString(),
      invoiceNumber,
      cashierName,
      paymentMethod,
      subtotal,
      discount,
      tax,
      total,
      paid: paidAmount,
      change: changeAmount,
      lines: cartItems.map((l) => ({
        id: l.id,
        name: l.name,
        sku: l.sku,
        price: l.price,
        quantity: l.quantity,
      })),
    })

    if (saved) {
      showToast('success', t('pos_transaction_saved', 'Transaksi berhasil disimpan'))
    } else {
      showToast('error', t('pos_transaction_save_failed', 'Gagal menyimpan transaksi'))
    }

    bumpBestSellerCounts(cartItems)
    setPaymentStage('receipt')
  }

  /* ── Sort label ── */
  const sortLabel = useMemo(() => {
    switch (sortKey) {
      case 'terlaris':
        return t('pos_sort_best_seller', 'Terlaris')
      case 'terbaru':
        return t('pos_sort_newest', 'Terbaru')
      case 'hargaTertinggi':
        return t('pos_sort_price_high', 'Harga Tertinggi')
      case 'hargaTerendah':
        return t('pos_sort_price_low', 'Harga Terendah')
      case 'az':
        return t('pos_sort_az', 'A → Z')
      case 'za':
        return t('pos_sort_za', 'Z → A')
    }
  }, [sortKey, t])

  /* ════════════════════ Render ════════════════════ */

  return (
    <div className="h-full min-h-0 overflow-hidden flex flex-col bg-background">
      <div className="flex-1 min-h-0 overflow-hidden p-0">
        <div className="h-full min-h-0 flex gap-2 overflow-hidden p-0 bg-transparent">

          {/* ═══════════ Panel: Daftar Item ═══════════ */}
          <div className="flex-1 min-w-0 min-h-0 bg-panel rounded-2xl border border-stroke shadow-[0_10px_30px_rgba(2,6,23,0.08)] flex flex-col overflow-hidden">
            <div className="shrink-0">
              {/* Title */}
              <div className="px-3 pt-2 pb-1">
                <h1 className="text-xl font-semibold text-font-teks-tebal tracking-tight">
                  {t('pos_cashier', 'Kasir POS')}
                </h1>
              </div>

              {/* Category dropdown */}
              <div className="px-3 pb-1.5">
                <h2 className="text-sm font-semibold text-font-teks-tebal mb-2">
                  {t('category', 'Kategori')}
                </h2>
                <div className="relative w-full max-w-[280px]" ref={categoryDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setCategoryDropdownOpen((v) => !v)}
                    className="w-full h-10 pl-3 pr-8 rounded-lg border border-stroke bg-panel text-sm font-semibold text-font-teks-tebal text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--true-bool)] focus:border-transparent transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.06] truncate"
                  >
                    {selectedCategoryId === 'all'
                      ? `${t('all', 'Semua')} (${products.length} ${t('item', 'item')})`
                      : (() => {
                          const cat = categories.find((c) => (c.id ?? c.pkid) === selectedCategoryId)
                          if (!cat) return '-'
                          const cId = cat.id ?? cat.pkid
                          const count = products.filter((p) => (p.item_category_pkid ?? 0) === cId).length
                          return `${cat.name} (${count} ${t('item', 'item')})`
                        })()}
                  </button>
                  <IconChevronDown className={`w-4 h-4 text-font-teks-tipis absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform ${categoryDropdownOpen ? 'rotate-180' : ''}`} />

                  {categoryDropdownOpen && (
                    <div className="absolute z-50 mt-1 w-full max-h-64 overflow-auto rounded-lg border border-stroke bg-panel shadow-lg py-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategoryId('all')
                          setCategoryDropdownOpen(false)
                        }}
                        className={`w-full text-left px-3 py-2 text-sm cursor-pointer transition-colors rounded-lg ${
                          selectedCategoryId === 'all'
                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-semibold'
                            : 'text-font-teks-tebal hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
                        }`}
                      >
                        {t('all', 'Semua')} ({products.length} {t('item', 'item')})
                      </button>
                      {[...categories]
                        .sort((a, b) => a.name.localeCompare(b.name, 'id-ID'))
                        .map((c) => {
                          const cId = c.id ?? c.pkid
                          const count = products.filter((p) => (p.item_category_pkid ?? 0) === cId).length
                          const isActive = selectedCategoryId === cId
                          return (
                            <button
                              key={cId}
                              type="button"
                              onClick={() => {
                                setSelectedCategoryId(cId)
                                setCategoryDropdownOpen(false)
                              }}
                              className={`w-full text-left px-3 py-2 text-sm cursor-pointer transition-colors rounded-lg ${
                                isActive
                                  ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-semibold'
                                  : 'text-font-teks-tebal hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
                              }`}
                            >
                              {c.name} ({count} {t('item', 'item')})
                            </button>
                          )
                        })}
                    </div>
                  )}
                </div>
              </div>

              {/* Items header + controls */}
              <div className="px-3 pb-1.5 border-b border-stroke">
                <div className="flex items-end justify-between gap-3">
                  <h2 className="text-sm font-semibold text-font-teks-tebal">{t('item_list', 'Daftar Item')}</h2>
                  <div className="flex items-center gap-2">
                    {/* sort dropdown */}
                    <div className="relative">
                      <button
                        ref={sortBtnRef}
                        type="button"
                        className="h-8 px-2.5 rounded-lg bg-panel border border-stroke hover:bg-black/[0.03] dark:hover:bg-white/[0.06] text-xs font-semibold text-font-teks-standar inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--true-bool)]"
                        onClick={() => setSortOpen((v) => !v)}
                        aria-haspopup="menu"
                        aria-expanded={sortOpen}
                      >
                        <IconSortUpDown className="w-4 h-4 text-font-teks-tipis" />
                        <span className="hidden sm:inline">{sortLabel}</span>
                        <IconChevronDown className={`w-4 h-4 text-font-teks-tipis transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {sortOpen ? (
                        <div
                          ref={sortMenuRef}
                          className="absolute right-0 mt-2 w-56 bg-panel border border-stroke rounded-xl shadow-[0_18px_40px_rgba(2,6,23,0.12)] overflow-hidden z-30"
                          role="menu"
                        >
                          {(
                            [
                              { key: 'terlaris', label: t('pos_sort_best_seller', 'Terlaris') },
                              { key: 'terbaru', label: t('pos_sort_newest', 'Terbaru') },
                              { key: 'hargaTertinggi', label: t('pos_sort_price_high', 'Harga Tertinggi') },
                              { key: 'hargaTerendah', label: t('pos_sort_price_low', 'Harga Terendah') },
                              { key: 'az', label: t('pos_sort_az', 'A → Z') },
                              { key: 'za', label: t('pos_sort_za', 'Z → A') },
                            ] as Array<{ key: SortKey; label: string }>
                          ).map((opt) => {
                            const active = sortKey === opt.key
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition-colors duration-150 ${
                                  active
                                    ? 'bg-black/[0.03] dark:bg-white/[0.06] text-[var(--true-bool)] font-semibold'
                                    : 'text-font-teks-standar'
                                }`}
                                onClick={() => {
                                  setSortKey(opt.key)
                                  setSortOpen(false)
                                }}
                                role="menuitem"
                              >
                                <span>{opt.label}</span>
                                {active ? <IconCheck className="w-4 h-4" /> : null}
                              </button>
                            )
                          })}
                        </div>
                      ) : null}
                    </div>

                    {/* search input */}
                    <div className="relative w-[200px]">
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t('search_item', 'Cari item...')}
                        className="w-full h-8 pl-8 pr-2.5 text-xs border border-stroke rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--true-bool)] focus:border-transparent bg-panel text-font-teks-standar placeholder:text-font-teks-tipis"
                      />
                      <IconSearch className="w-4 h-4 text-font-teks-tipis absolute left-2.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Product grid */}
            <div className="flex-1 min-h-0 px-3 py-3 overflow-y-auto overflow-x-hidden scrollbar-brand">
              {sortedProducts.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-font-teks-tipis">
                  {t('no_items_found', 'Tidak ada item ditemukan')}
                </div>
              ) : (
                <div className="w-full max-w-full mx-auto">
                  <div className="grid grid-cols-4 gap-x-3 gap-y-3 justify-items-center">
                    {sortedProducts.map((p) => {
                      const pId = p.id ?? p.pkid
                      const catName = categoryNameById.get(p.item_category_pkid ?? 0) ?? t('item_list', 'Daftar Item')
                      const barcode = safeText(p.code)

                      return (
                        <div
                          key={pId}
                          className="bg-panel rounded-[18px] border border-stroke overflow-hidden shadow-[0_6px_14px_rgba(2,6,23,0.10)] hover:shadow-[0_10px_22px_rgba(2,6,23,0.14)] transition-shadow duration-200 ease-out w-full max-w-[210px] h-[220px]"
                        >
                          <div className="h-[104px] w-full bg-black/[0.02] dark:bg-white/[0.03] flex items-center justify-center p-2">
                            <div className="w-full h-full rounded-[14px] bg-white dark:bg-black/20 border border-black/[0.05] dark:border-white/[0.08] flex items-center justify-center overflow-hidden">
                              <Image src="/images/product-placeholder.png" alt={p.name} width={210} height={104} className="w-full h-full object-contain" priority={false} />
                            </div>
                          </div>

                          <div className="px-3 pt-1.5 pb-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="text-[11px] leading-4 text-font-teks-tipis truncate">{catName}</div>
                              <div className="text-[11px] leading-4 text-font-teks-tipis tabular-nums truncate max-w-[90px] text-right">{barcode}</div>
                            </div>

                            <div className="mt-0.5 text-[16px] font-semibold text-font-teks-tebal leading-[1.12] truncate">
                              {p.name}
                            </div>

                            <div className="mt-1.5 flex items-end justify-between gap-2">
                              <div>
                                <div className="text-[14px] font-semibold text-font-teks-tebal tracking-tight">{formatPrice(p.selling_price ?? 0)}</div>
                                {(() => {
                                  const stock = stockMap.get(pId)
                                  const qty = stock?.available_quantity
                                  if (qty === undefined || qty === null) {
                                    return <div className="text-[10px] text-font-teks-tipis mt-0.5">{t('pos_stock_loading', 'Memuat stok...')}</div>
                                  }
                                  return (
                                    <div className={`text-[10px] mt-0.5 font-medium ${qty > 10 ? 'text-emerald-600 dark:text-emerald-400' : qty > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'}`}>
                                      {t('pos_stock', 'Stok')}: {qty} {stock?.has_stock === false && `(${t('pos_out_of_stock', 'Habis')})`}
                                    </div>
                                  )
                                })()}
                              </div>
                              <button
                                type="button"
                                onClick={() => addToCart(p)}
                                className="w-8 h-8 rounded-full bg-[var(--true-bool)] hover:brightness-110 text-white flex items-center justify-center shadow-[0_1px_2px_rgba(2,6,23,0.18)] hover:shadow-[0_4px_10px_rgba(2,6,23,0.20)] transition-[filter,box-shadow] duration-150"
                                title={t('add', 'Tambah')}
                              >
                                <IconPlus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ═══════════ Panel: Cart / Invoice ═══════════ */}
          <div className="w-[330px] min-h-0 bg-panel rounded-2xl border border-stroke shadow-[0_10px_30px_rgba(2,6,23,0.08)] flex flex-col overflow-hidden">
            {/* header */}
            <div className="shrink-0 px-2.5 py-2 border-b border-stroke">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="text-sm font-bold text-font-teks-tebal">{t('invoice', 'Faktur')}</h2>
                  <p className="text-xs text-font-teks-tipis font-medium">{invoiceNumber}</p>
                </div>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-font-teks-tipis hover:text-red-600 transition-colors"
                  title={t('clear_cart', 'Kosongkan keranjang')}
                >
                  <IconX className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* cart items */}
            <div ref={invoiceListRef} className="flex-1 min-h-0 overflow-y-auto px-2.5 py-2 scrollbar-brand">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-font-teks-tipis">
                  <IconShoppingCartEmpty className="w-14 h-14 mb-3" />
                  <p className="text-sm">{t('empty_cart', 'Keranjang kosong')}</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="bg-transparent rounded-lg px-2 py-1.5 group border border-stroke hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-font-teks-tebal text-[13px] leading-snug truncate">{item.name}</h3>
                          <p className="text-[10px] text-font-teks-tipis tabular-nums truncate">{item.sku}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-font-teks-tipis hover:text-red-600 transition-opacity opacity-0 group-hover:opacity-100"
                          title={t('delete', 'Hapus')}
                        >
                          <IconTrash className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="mt-1 flex items-end justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-6 h-6 rounded-md bg-panel border border-stroke text-font-teks-standar flex items-center justify-center hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-600 dark:hover:bg-red-500/15 dark:hover:text-red-300 transition-colors"
                            aria-label="Kurangi"
                          >
                            <IconMinus className="w-3.5 h-3.5 text-current" />
                          </button>
                          <span className="text-[12px] font-bold text-font-teks-tebal w-6 text-center tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-6 h-6 rounded-md bg-panel border border-stroke text-font-teks-standar flex items-center justify-center hover:bg-emerald-500/10 hover:border-emerald-500/30 hover:text-emerald-700 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300 transition-colors"
                            aria-label="Tambah"
                          >
                            <IconPlus className="w-3.5 h-3.5 text-current" />
                          </button>
                        </div>

                        <div className="text-[11px] text-font-teks-tipis font-semibold tabular-nums whitespace-nowrap">@ {formatPrice(item.price)}</div>
                        <div className="text-right tabular-nums whitespace-nowrap">
                          <p className="text-[13px] font-bold text-font-teks-tebal leading-4">{formatPrice(item.price * item.quantity)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* summary + payment */}
            <div className="shrink-0 border-t border-stroke">
              <div className="px-2.5 pt-2 pb-2 space-y-0.5">
                <div className="flex justify-between text-xs">
                  <span className="text-font-teks-standar">{t('subtotal', 'Subtotal')}</span>
                  <span className="font-semibold text-font-teks-tebal">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-font-teks-standar">{t('discount', 'Diskon')}</span>
                  <span className="font-semibold text-red-600">{formatPrice(discount)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-font-teks-standar">{t('tax', 'Pajak')}</span>
                  <span className="font-semibold text-font-teks-tebal">{formatPrice(tax)}</span>
                </div>
                <div className="pt-1.5 border-t border-stroke">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-font-teks-tebal">{t('total', 'Total')}</span>
                    <span className="text-lg font-medium text-[var(--true-bool)]">{formatPrice(total)}</span>
                  </div>
                </div>
              </div>

              <div className="px-2.5 pb-2.5">
                <h3 className="text-xs font-semibold text-font-teks-tebal mb-1.5">{t('payment_method', 'Metode Pembayaran')}</h3>
                <div className="grid grid-cols-4 gap-1.5 mb-2">
                  {(
                    [
                      { key: 'tunai', label: t('payment_cash', 'Tunai') },
                      { key: 'kartu', label: t('payment_card', 'Kartu') },
                      { key: 'transfer', label: t('payment_transfer', 'Transfer') },
                      { key: 'qris', label: 'QRIS' },
                    ] as Array<{ key: PaymentMethod; label: string }>
                  ).map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setPaymentMethod(m.key)}
                      className={`py-1 px-1.5 rounded-md text-[11px] font-semibold transition-all inline-flex items-center justify-center gap-1 ${
                        paymentMethod === m.key
                          ? 'bg-[var(--true-bool)] text-white shadow-sm'
                          : 'bg-black/[0.03] dark:bg-white/[0.06] text-font-teks-standar hover:bg-black/[0.05] dark:hover:bg-white/[0.09]'
                      }`}
                    >
                      <PaymentMethodIcon method={m.key} />
                      {m.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={openPayment}
                  disabled={cartItems.length === 0}
                  className={
                    'w-full bg-[var(--true-bool)] hover:brightness-110 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all duration-200 shadow-md hover:shadow-lg ' +
                    'disabled:bg-transparent disabled:text-font-teks-tipis disabled:border disabled:border-stroke disabled:shadow-none disabled:cursor-not-allowed'
                  }
                >
                  <IconPaymentWallet className="w-5 h-5" />
                  {t('payment_title', 'Pembayaran')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════ Payment Modal ═══════════ */}
      {showPaymentModal && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 bg-black/50 dark:bg-black/60 flex items-center justify-center z-50 p-4"
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) setShowPaymentModal(false)
              }}
            >
              <div className="bg-panel rounded-2xl p-6 w-full max-w-md mx-auto animate-scale-in shadow-[0_20px_60px_rgba(2,6,23,0.28)] border border-stroke">
                {paymentStage === 'processing' ? (
                  <div className="text-center">
                    <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-emerald-600 dark:text-emerald-300 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-font-teks-tebal mb-2">{t('payment_processing_title', 'Memproses Pembayaran')}</h3>
                    <p className="text-font-teks-standar">{t('payment_processing_subtitle', 'Mohon tunggu sebentar...')}</p>
                  </div>
                ) : paymentStage === 'receipt' ? (
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-font-teks-tebal">{t('payment_success_title', 'Pembayaran Berhasil')}</h3>
                        <p className="text-sm text-font-teks-tipis">{t('payment_success_subtitle', 'Transaksi telah selesai')}</p>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                        <IconCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
                      </div>
                    </div>

                    <div className="mt-5 border border-stroke rounded-xl overflow-hidden">
                      <div className="px-4 py-3 bg-black/[0.02] dark:bg-white/[0.04] flex items-center justify-between">
                        <div className="text-xs text-font-teks-tipis">{t('invoice', 'Faktur')}</div>
                        <div className="text-sm font-semibold text-font-teks-tebal tabular-nums">{invoiceNumber}</div>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between">
                        <div className="text-xs text-font-teks-tipis">{t('method', 'Metode')}</div>
                        <div className="text-sm font-semibold text-font-teks-tebal capitalize">{paymentMethod}</div>
                      </div>
                      <div className="px-4 py-3 bg-black/[0.02] dark:bg-white/[0.04] flex items-center justify-between">
                        <div className="text-xs text-font-teks-tipis">{t('total', 'Total')}</div>
                        <div className="text-sm font-semibold text-font-teks-tebal tabular-nums">{formatPrice(total)}</div>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between">
                        <div className="text-xs text-font-teks-tipis">{t('payment_cash', 'Tunai')}</div>
                        <div className="text-sm font-semibold text-font-teks-tebal tabular-nums">{formatPrice(paidAmount)}</div>
                      </div>
                      <div className="px-4 py-3 bg-black/[0.02] dark:bg-white/[0.04] flex items-center justify-between">
                        <div className="text-xs text-font-teks-tipis">{t('change', 'Kembalian')}</div>
                        <div className="text-lg font-semibold text-font-teks-tebal tabular-nums">{formatPrice(changeAmount)}</div>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-stroke px-4 py-3 flex items-center justify-between">
                      <div className="text-sm text-font-teks-standar">{t('change_money', 'Uang Kembalian')}</div>
                      <div className="text-2xl font-semibold text-font-teks-tebal tabular-nums">{formatPrice(changeAmount)}</div>
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setShowPaymentModal(false)
                          clearCart()
                          setPaymentStage('form')
                        }}
                        className="px-4 py-2 rounded-lg bg-[var(--true-bool)] hover:brightness-110 text-white font-semibold"
                      >
                        {t('new_transaction', 'Transaksi Baru')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-font-teks-tebal">{t('payment_title', 'Pembayaran')}</h3>
                        <p className="text-sm text-font-teks-tipis">{t('payment_check_before_pay', 'Periksa sebelum membayar')}</p>
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-y-2 text-sm">
                      <div className="text-font-teks-standar">{t('date', 'Tanggal')}</div>
                      <div className="text-right text-font-teks-tebal">{today}</div>

                      <div className="text-font-teks-standar">{t('cashier', 'Kasir')}</div>
                      <div className="text-right text-font-teks-tebal">{cashierName}</div>

                      <div className="text-font-teks-standar">{t('invoice', 'Faktur')}</div>
                      <div className="text-right text-font-teks-tebal">{invoiceNumber}</div>

                      <div className="text-font-teks-standar">{t('payment_method', 'Metode Pembayaran')}</div>
                      <div className="text-right text-font-teks-tebal capitalize">{paymentMethod}</div>

                      <div className="text-font-teks-standar">{t('subtotal', 'Subtotal')}</div>
                      <div className="text-right text-font-teks-tebal font-semibold">{formatPrice(subtotal)}</div>

                      <div className="text-font-teks-standar">{t('discount', 'Diskon')}</div>
                      <div className="text-right text-red-600 font-semibold">{formatPrice(discount)}</div>

                      <div className="text-font-teks-standar">{t('total', 'Total')}</div>
                      <div className="text-right text-font-teks-tebal text-2xl font-semibold tabular-nums">{formatPrice(total)}</div>
                    </div>

                    {paymentMethod === 'tunai' ? (
                      <div className="mt-6">
                        <div className="text-sm text-font-teks-standar mb-2">{t('cash_amount', 'Jumlah Tunai')}</div>
                        <div className="flex items-center border border-stroke rounded-xl bg-panel">
                          <div className="px-4 py-3 bg-black/[0.03] dark:bg-white/[0.06] text-font-teks-standar font-semibold rounded-l-xl border-r border-stroke">Rp</div>
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            className="flex-1 px-4 py-3 outline-none text-right font-semibold text-font-teks-tebal bg-panel tabular-nums placeholder:text-font-teks-tipis/60 placeholder:font-semibold"
                            value={cashPaidText}
                            onChange={(e) => {
                              const raw = e.target.value
                              const digits = raw.replace(/\D/g, '')
                              setCashPaidText(digits)
                              setCashPaid(Math.max(0, Number(digits || 0)))
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                void onPay()
                              }
                            }}
                            placeholder="0"
                          />
                        </div>
                        {paymentError ? <div className="mt-2 text-xs text-red-600">{paymentError}</div> : null}
                      </div>
                    ) : null}

                    <div className="mt-8 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setShowPaymentModal(false)}
                        className="px-4 py-2 rounded-lg border border-stroke text-font-teks-standar hover:bg-black/[0.03] dark:hover:bg-white/[0.06]"
                      >
                        {t('back', 'Kembali')}
                      </button>
                      <button
                        type="button"
                        onClick={onPay}
                        disabled={cartItems.length === 0}
                        className="px-4 py-2 rounded-lg bg-[var(--true-bool)] hover:brightness-110 text-white font-semibold disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        {t('pay', 'Bayar')}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>,
            document.body
          )
        : null}

      {/* ═══════════ Toast ═══════════ */}
      {toast ? (
        <div className="fixed top-4 right-4 z-[70]">
          <div
            className={
              'min-w-[260px] max-w-[360px] rounded-xl border px-3 py-2 shadow-[0_16px_30px_rgba(2,6,23,0.18)] bg-panel ' +
              (toast.type === 'success' ? 'border-emerald-500/30' : 'border-red-500/30')
            }
            role="status"
            aria-live="polite"
          >
            <div className="flex items-start gap-2">
              <div className={'mt-1 w-2.5 h-2.5 rounded-full ' + (toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500')} />
              <div className="flex-1">
                <div className="text-sm font-semibold text-font-teks-tebal">{toast.type === 'success' ? t('success', 'Berhasil') : t('failed', 'Gagal')}</div>
                <div className="text-xs text-font-teks-tipis mt-0.5">{toast.message}</div>
              </div>
              <button
                type="button"
                className="shrink-0 text-xs px-2 py-1 rounded-lg border border-stroke hover:bg-black/[0.03] dark:hover:bg-white/[0.06]"
                onClick={() => setToast(null)}
                aria-label="Tutup notifikasi"
              >
                {t('close', 'Tutup')}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
