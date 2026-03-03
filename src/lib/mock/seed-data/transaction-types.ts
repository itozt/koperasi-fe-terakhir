/**
 * Mock Data - Transaction Types Seed Data
 * Based on Accurate.id transactionTypeOption structure
 * System Constants - Read Only (cannot be added/edited/deleted by users)
 */

// ============================================================================
// TYPES
// ============================================================================

export type ModuleCategory =
  | 'SALES'
  | 'PURCHASE'
  | 'INVENTORY'
  | 'CASH_BANK'
  | 'GENERAL_LEDGER'
  | 'FIXED_ASSET'
  | 'TAX'
  | 'HR'
  | 'MASTER_DATA'
  | 'OTHER';

export interface TransactionType {
  id: string; // Primary Key (e.g., "SI", "PO", "BVC")
  name: string; // Display Name (e.g., "Faktur Penjualan")
  module_category: ModuleCategory; // For UI Grouping
  is_active: boolean;
  created_at: string;
  updated_at: string;
  is_deleted?: boolean;
}

// ============================================================================
// MODULE CATEGORY LABELS (for UI display)
// ============================================================================

export const MODULE_CATEGORY_LABELS: Record<ModuleCategory, string> = {
  SALES: 'Penjualan',
  PURCHASE: 'Pembelian',
  INVENTORY: 'Persediaan',
  CASH_BANK: 'Kas & Bank',
  GENERAL_LEDGER: 'Buku Besar',
  FIXED_ASSET: 'Aset Tetap',
  TAX: 'Perpajakan',
  HR: 'SDM',
  MASTER_DATA: 'Data Master',
  OTHER: 'Lainnya',
};

export const ALL_MODULE_CATEGORIES: ModuleCategory[] = [
  'SALES',
  'PURCHASE',
  'INVENTORY',
  'CASH_BANK',
  'GENERAL_LEDGER',
  'FIXED_ASSET',
  'TAX',
  'HR',
  'MASTER_DATA',
];

// ============================================================================
// CONSTANTS
// ============================================================================

const NOW = '2024-01-01T00:00:00.000Z';

export const TRANSACTION_TYPE_SEED_DATA: TransactionType[] = [
  // ==========================================
  // A. SALES (PENJUALAN)
  // ==========================================
  {
    id: 'SQ',
    name: 'Penawaran Penjualan',
    module_category: 'SALES',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'SO',
    name: 'Pesanan Penjualan',
    module_category: 'SALES',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'DO',
    name: 'Pengiriman Pesanan',
    module_category: 'SALES',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'SI',
    name: 'Faktur Penjualan',
    module_category: 'SALES',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'SRT',
    name: 'Retur Penjualan',
    module_category: 'SALES',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'SID',
    name: 'Uang Muka Penjualan',
    module_category: 'SALES',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'SPA',
    name: 'Penyesuaian Harga/Diskon',
    module_category: 'SALES',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },

  // ==========================================
  // B. PURCHASE (PEMBELIAN)
  // ==========================================
  {
    id: 'PR',
    name: 'Permintaan Barang',
    module_category: 'PURCHASE',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'PO',
    name: 'Pesanan Pembelian',
    module_category: 'PURCHASE',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'RI',
    name: 'Penerimaan Barang',
    module_category: 'PURCHASE',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'PI',
    name: 'Faktur Pembelian',
    module_category: 'PURCHASE',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'PRT',
    name: 'Retur Pembelian',
    module_category: 'PURCHASE',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'PID',
    name: 'Uang Muka Pembelian',
    module_category: 'PURCHASE',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'VPA',
    name: 'Harga Pemasok',
    module_category: 'PURCHASE',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },

  // ==========================================
  // C. INVENTORY (PERSEDIAAN)
  // ==========================================
  {
    id: 'IA',
    name: 'Penyesuaian Persediaan',
    module_category: 'INVENTORY',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'IT',
    name: 'Pemindahan Barang',
    module_category: 'INVENTORY',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'JC',
    name: 'Pekerjaan Pesanan',
    module_category: 'INVENTORY',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'OPO',
    name: 'Perintah Stok Opname',
    module_category: 'INVENTORY',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'OPR',
    name: 'Hasil Stok Opname',
    module_category: 'INVENTORY',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'MA',
    name: 'Penambahan Bahan Baku',
    module_category: 'INVENTORY',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'RO',
    name: 'Penyelesaian Pesanan',
    module_category: 'INVENTORY',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'SNE',
    name: 'Pengisian Nomor Seri',
    module_category: 'INVENTORY',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'ITM',
    name: 'Barang & Jasa',
    module_category: 'INVENTORY',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'MAL',
    name: 'Alokasi Bahan Proyek',
    module_category: 'INVENTORY',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },

  // ==========================================
  // D. CASH_BANK (KAS & BANK)
  // ==========================================
  {
    id: 'BVC',
    name: 'Nomor Bukti Kas/Bank',
    module_category: 'CASH_BANK',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'BT',
    name: 'Transfer Bank',
    module_category: 'CASH_BANK',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'EXP',
    name: 'Pencatatan Beban',
    module_category: 'CASH_BANK',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'TFO',
    name: 'Perintah Pembayaran',
    module_category: 'CASH_BANK',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'BTF',
    name: 'Transfer Anggaran',
    module_category: 'CASH_BANK',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },

  // ==========================================
  // E. GENERAL_LEDGER (BUKU BESAR)
  // ==========================================
  {
    id: 'JV',
    name: 'Jurnal Umum',
    module_category: 'GENERAL_LEDGER',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'DFT',
    name: 'Draf Transaksi',
    module_category: 'GENERAL_LEDGER',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },

  // ==========================================
  // F. FIXED_ASSET (ASET TETAP)
  // ==========================================
  {
    id: 'FAA',
    name: 'Aset Tetap',
    module_category: 'FIXED_ASSET',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'FAD',
    name: 'Disposisi Aset Tetap',
    module_category: 'FIXED_ASSET',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'FAE',
    name: 'Perubahan Aset Tetap',
    module_category: 'FIXED_ASSET',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'AST',
    name: 'Pindah Aset',
    module_category: 'FIXED_ASSET',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },

  // ==========================================
  // G. TAX (PERPAJAKAN)
  // ==========================================
  {
    id: 'PPN',
    name: 'SPT PPN/PPNBM',
    module_category: 'TAX',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'P15',
    name: 'Bukti Potong PPh Ps.15',
    module_category: 'TAX',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'P21',
    name: 'Bukti Potong PPh Ps.21',
    module_category: 'TAX',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'PJK',
    name: 'Bukti Potong PPh Ps.4(2)',
    module_category: 'TAX',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'PPT',
    name: 'Bukti Potong PPh23',
    module_category: 'TAX',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },

  // ==========================================
  // H. HR (SDM)
  // ==========================================
  {
    id: 'EMP',
    name: 'Karyawan',
    module_category: 'HR',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'EPY',
    name: 'Pencatatan Gaji',
    module_category: 'HR',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'CKI',
    name: 'Check-in',
    module_category: 'HR',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },

  // ==========================================
  // I. MASTER_DATA (DATA MASTER)
  // ==========================================
  {
    id: 'CST',
    name: 'Pelanggan',
    module_category: 'MASTER_DATA',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
  {
    id: 'VDR',
    name: 'Pemasok',
    module_category: 'MASTER_DATA',
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
    is_deleted: false,
  },
];
