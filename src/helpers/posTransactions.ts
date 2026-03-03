export type PosPaymentMethod = 'tunai' | 'kartu' | 'transfer' | 'qris'

export type PosTransactionLine = {
  id: number
  name: string
  sku: string
  price: number
  quantity: number
}

export type PosTransaction = {
  id: string
  createdAt: string
  invoiceNumber: string
  cashierName: string
  paymentMethod: PosPaymentMethod
  subtotal: number
  discount: number
  tax: number
  total: number
  paid: number
  change: number
  lines: PosTransactionLine[]
}

const POS_TRANSACTIONS_KEY = 'koperasi.pos.transactions.v1'

export function loadPosTransactions(): PosTransaction[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(POS_TRANSACTIONS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed
      .filter(Boolean)
      .filter((t: unknown) => typeof t === 'object')
      .map((t: Record<string, unknown>) => ({
        id: String(t.id ?? ''),
        createdAt: String(t.createdAt ?? ''),
        invoiceNumber: String(t.invoiceNumber ?? ''),
        cashierName: String(t.cashierName ?? ''),
        paymentMethod: (t.paymentMethod ?? 'tunai') as PosPaymentMethod,
        subtotal: Number(t.subtotal ?? 0),
        discount: Number(t.discount ?? 0),
        tax: Number(t.tax ?? 0),
        total: Number(t.total ?? 0),
        paid: Number(t.paid ?? 0),
        change: Number(t.change ?? 0),
        lines: Array.isArray(t.lines)
          ? (t.lines as Record<string, unknown>[]).map((l) => ({
              id: Number(l.id ?? 0),
              name: String(l.name ?? ''),
              sku: String(l.sku ?? ''),
              price: Number(l.price ?? 0),
              quantity: Number(l.quantity ?? 0),
            }))
          : [],
      }))
      .sort((a: PosTransaction, b: PosTransaction) => String(b.createdAt).localeCompare(String(a.createdAt)))
  } catch {
    return []
  }
}

export function savePosTransaction(tx: PosTransaction): boolean {
  if (typeof window === 'undefined') return false
  try {
    const current = loadPosTransactions()
    const next = [tx, ...current].slice(0, 500)
    localStorage.setItem(POS_TRANSACTIONS_KEY, JSON.stringify(next))
    return true
  } catch {
    return false
  }
}

export function clearPosTransactions() {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(POS_TRANSACTIONS_KEY)
  } catch {
    // ignore
  }
}
