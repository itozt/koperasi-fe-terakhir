/**
 * Mock Data - Journal Voucher Seed Data
 * Based on Accurate.id journal voucher structure
 * Implements Header (JournalVoucher) and Detail (JournalDetail) tables
 * NO branch/department fields as per user requirement
 */

import { CheckCircle, FileEdit, XCircle } from 'lucide-react';

// ============================================================================
// TYPES & ENUMS
// ============================================================================

/**
 * Journal Status
 * DRAFT = Not yet posted
 * POSTED = Posted to ledger
 * VOID = Cancelled/Voided
 */
export type JournalStatus = 'DRAFT' | 'POSTED' | 'VOID';

/**
 * Subsidiary Type for sub-ledger tracking
 */
export type SubsidiaryType = 'CUSTOMER' | 'VENDOR' | 'EMPLOYEE' | null;

// ============================================================================
// INTERFACES
// ============================================================================

/**
 * Header table - Main journal voucher transaction
 */
export interface JournalVoucher {
  id: number;
  transaction_number: string; // e.g., "JV.2026.01.00001"
  trans_date: string; // ISO date

  // References
  numbering_format_id: number; // FK to Numbering
  transaction_type_id: number; // FK to TransactionType

  // Description
  description: string | null;
  ref: string | null; // External reference number

  // Totals (Denormalized for display)
  total_debit: number;
  total_credit: number;

  // Status
  status: JournalStatus;
  is_balanced: boolean;

  // Meta
  is_deleted: boolean;
  created_by: number;
  created_at: string;
  updated_at: string;

  // Computed (for UI display)
  detail_list?: JournalDetail[];
  transaction_type_name?: string;
  numbering_name?: string;

  // Documents
  attachments?: Array<{
    id: string;
    url: string;
    name: string;
    type: string;
    size: number;
  }>;
}

/**
 * Detail table - Journal line items
 */
export interface JournalDetail {
  id: number;
  journal_voucher_id: number; // FK to JournalVoucher
  sequence: number; // Row order (1, 2, 3...)

  // Account
  account_id: number; // FK to COA
  account_code?: string; // Denormalized for display
  account_name?: string; // Denormalized for display

  // Amounts
  debit_amount: number;
  credit_amount: number;

  // Subsidiary (Buku Pembantu)
  subsidiary_type: SubsidiaryType;
  subsidiary_id: number | null;
  subsidiary_name?: string; // Denormalized for display

  // Currency
  currency_id: number; // Default 50 (IDR)
  exchange_rate: number; // Default 1
  prime_amount: number; // Original currency amount

  // Note
  memo: string | null;
}

// ============================================================================
// COLLECTION KEYS
// ============================================================================

export const JOURNAL_VOUCHER_COLLECTION_KEY = 'journal_voucher';
export const JOURNAL_DETAIL_COLLECTION_KEY = 'journal_detail';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Enrich journal with its detail lines
 */
export function enrichJournalWithDetails(
  journal: JournalVoucher,
  allDetails: JournalDetail[],
): JournalVoucher {
  const details = allDetails
    .filter(d => d.journal_voucher_id === journal.id)
    .sort((a, b) => a.sequence - b.sequence);

  return {
    ...journal,
    detail_list: details,
  };
}

/**
 * Calculate if journal is balanced
 */
export function isJournalBalanced(details: JournalDetail[]): boolean {
  const totalDebit = details.reduce((sum, d) => sum + d.debit_amount, 0);
  const totalCredit = details.reduce((sum, d) => sum + d.credit_amount, 0);
  return Math.abs(totalDebit - totalCredit) < 0.01; // Tolerance for floating point
}

/**
 * Get status label for display
 */
export function getJournalStatusLabel(status: JournalStatus): string {
  const labels: Record<JournalStatus, string> = {
    DRAFT: 'Draft',
    POSTED: 'Posted',
    VOID: 'Void',
  };
  return labels[status] || status;
}

/**
 * Get status color config
 */
export function getJournalStatusConfig(status: JournalStatus): {
  bg: string;
  text: string;
  icon: typeof FileEdit | typeof CheckCircle | typeof XCircle;
  className: string;
} {
  const configs: Record<
    JournalStatus,
    {
      bg: string;
      text: string;
      icon: typeof FileEdit | typeof CheckCircle | typeof XCircle;
      className: string;
    }
  > = {
    DRAFT: {
      bg: 'bg-yellow-100 dark:bg-yellow-900/30',
      text: 'text-yellow-700 dark:text-yellow-300',
      icon: FileEdit,
      className: 'border-yellow-200 bg-yellow-50 text-yellow-700',
    },
    POSTED: {
      bg: 'bg-green-100 dark:bg-green-900/30',
      text: 'text-green-700 dark:text-green-300',
      icon: CheckCircle,
      className: 'border-green-200 bg-green-50 text-green-700',
    },
    VOID: {
      bg: 'bg-red-100 dark:bg-red-900/30',
      text: 'text-red-700 dark:text-red-300',
      icon: XCircle,
      className: 'border-red-200 bg-red-50 text-red-700',
    },
  };
  return configs[status] || configs.DRAFT;
}

// ============================================================================
// SEED DATA - HEADERS
// ============================================================================

export const JOURNAL_VOUCHER_SEED_DATA: JournalVoucher[] = [
  // === Monthly Depreciation Entries (Like Accurate Example) ===
  {
    id: 1,
    transaction_number: 'JV.2026.01.00001',
    trans_date: '2026-01-31',
    numbering_format_id: 50, // Jurnal Umum
    transaction_type_id: 1, // General Journal
    description: 'Proses Akhir Bulan (Januari, 2026)',
    ref: 'Januari 2026',
    total_debit: 185485416.66,
    total_credit: 185485416.66,
    status: 'POSTED',
    is_balanced: true,
    is_deleted: false,
    created_by: 1,
    created_at: '2026-01-31T20:00:00Z',
    updated_at: '2026-01-31T20:00:00Z',
  },
  {
    id: 2,
    transaction_number: 'JV.2026.01.00002',
    trans_date: '2026-01-15',
    numbering_format_id: 50,
    transaction_type_id: 1,
    description: 'Jurnal Penyesuaian Beban Dibayar Dimuka',
    ref: null,
    total_debit: 25000000,
    total_credit: 25000000,
    status: 'POSTED',
    is_balanced: true,
    is_deleted: false,
    created_by: 1,
    created_at: '2026-01-15T10:00:00Z',
    updated_at: '2026-01-15T10:00:00Z',
  },
  {
    id: 3,
    transaction_number: 'JV.2026.01.00003',
    trans_date: '2026-01-20',
    numbering_format_id: 50,
    transaction_type_id: 1,
    description: 'Koreksi Pencatatan Pendapatan Diterima Dimuka',
    ref: 'ADJ-001',
    total_debit: 15750000,
    total_credit: 15750000,
    status: 'POSTED',
    is_balanced: true,
    is_deleted: false,
    created_by: 1,
    created_at: '2026-01-20T14:30:00Z',
    updated_at: '2026-01-20T14:30:00Z',
  },
  {
    id: 4,
    transaction_number: 'JV.2025.12.00015',
    trans_date: '2025-12-31',
    numbering_format_id: 50,
    transaction_type_id: 1,
    description: 'Proses Akhir Bulan (Desember, 2025)',
    ref: 'Desember 2025',
    total_debit: 5409366458.33,
    total_credit: 5409366458.33,
    status: 'POSTED',
    is_balanced: true,
    is_deleted: false,
    created_by: 1,
    created_at: '2025-12-31T23:00:00Z',
    updated_at: '2025-12-31T23:00:00Z',
  },
  {
    id: 5,
    transaction_number: 'JV.2026.01.00004',
    trans_date: '2026-01-25',
    numbering_format_id: 50,
    transaction_type_id: 1,
    description: 'Jurnal Accrual Gaji Januari',
    ref: 'PAYROLL-01',
    total_debit: 175000000,
    total_credit: 175000000,
    status: 'DRAFT',
    is_balanced: true,
    is_deleted: false,
    created_by: 1,
    created_at: '2026-01-25T09:00:00Z',
    updated_at: '2026-01-25T09:00:00Z',
  },
  {
    id: 6,
    transaction_number: 'JV.2026.01.00005',
    trans_date: '2026-01-10',
    numbering_format_id: 50,
    transaction_type_id: 1,
    description: 'Reklasifikasi Hutang Jangka Panjang',
    ref: 'RECLASS-001',
    total_debit: 500000000,
    total_credit: 500000000,
    status: 'POSTED',
    is_balanced: true,
    is_deleted: false,
    created_by: 1,
    created_at: '2026-01-10T11:00:00Z',
    updated_at: '2026-01-10T11:00:00Z',
  },
  {
    id: 7,
    transaction_number: 'JV.2025.12.00014',
    trans_date: '2025-12-28',
    numbering_format_id: 50,
    transaction_type_id: 1,
    description: 'Jurnal Penutup Tahun 2025',
    ref: 'CLOSING-2025',
    total_debit: 2500000000,
    total_credit: 2500000000,
    status: 'POSTED',
    is_balanced: true,
    is_deleted: false,
    created_by: 1,
    created_at: '2025-12-28T16:00:00Z',
    updated_at: '2025-12-28T16:00:00Z',
  },
  {
    id: 8,
    transaction_number: 'JV.2026.01.00006',
    trans_date: '2026-01-05',
    numbering_format_id: 50,
    transaction_type_id: 1,
    description: 'Pencatatan Selisih Kurs',
    ref: 'FOREX-001',
    total_debit: 12500000,
    total_credit: 12500000,
    status: 'VOID',
    is_balanced: true,
    is_deleted: false,
    created_by: 1,
    created_at: '2026-01-05T08:30:00Z',
    updated_at: '2026-01-06T10:00:00Z',
  },
  {
    id: 9,
    transaction_number: 'JV.2026.01.00007',
    trans_date: '2026-01-12',
    numbering_format_id: 50,
    transaction_type_id: 1,
    description: 'Jurnal Pengakuan Pendapatan',
    ref: 'REV-001',
    total_debit: 87500000,
    total_credit: 87500000,
    status: 'POSTED',
    is_balanced: true,
    is_deleted: false,
    created_by: 1,
    created_at: '2026-01-12T13:00:00Z',
    updated_at: '2026-01-12T13:00:00Z',
  },
  {
    id: 10,
    transaction_number: 'JV.2026.01.00008',
    trans_date: '2026-01-18',
    numbering_format_id: 50,
    transaction_type_id: 1,
    description: 'Koreksi Perhitungan Pajak',
    ref: 'TAX-ADJ-001',
    total_debit: 8750000,
    total_credit: 8750000,
    status: 'POSTED',
    is_balanced: true,
    is_deleted: false,
    created_by: 1,
    created_at: '2026-01-18T15:30:00Z',
    updated_at: '2026-01-18T15:30:00Z',
  },
  // Deleted item for testing
  {
    id: 11,
    transaction_number: 'JV.2025.11.00010',
    trans_date: '2025-11-30',
    numbering_format_id: 50,
    transaction_type_id: 1,
    description: 'Jurnal Dihapus - Test',
    ref: 'DELETED-TEST',
    total_debit: 5000000,
    total_credit: 5000000,
    status: 'DRAFT',
    is_balanced: true,
    is_deleted: true,
    created_by: 1,
    created_at: '2025-11-30T10:00:00Z',
    updated_at: '2025-12-01T09:00:00Z',
  },
  // PEU - Period End Unrealized Gain/Loss Journal (Revaluation) for January 2026
  {
    id: 100,
    transaction_number: 'PEU.2026.01.0001',
    trans_date: '2026-01-31',
    numbering_format_id: 52, // PEU numbering format
    transaction_type_id: 8, // Revaluation transaction type
    description: 'Jurnal Revaluasi Kurs - Januari 2026',
    ref: 'PE.2026.01',
    total_debit: 2500000,
    total_credit: 2500000,
    status: 'POSTED',
    is_balanced: true,
    is_deleted: false,
    created_by: 1,
    created_at: '2026-01-31T23:00:00Z',
    updated_at: '2026-01-31T23:00:00Z',
  },
];

// ============================================================================
// SEED DATA - DETAILS
// ============================================================================

export const JOURNAL_DETAIL_SEED_DATA: JournalDetail[] = [
  // === Journal 1: Monthly Depreciation ===
  {
    id: 1,
    journal_voucher_id: 1,
    sequence: 1,
    account_id: 612, // Beban Penyusutan Peralatan
    account_code: '6-1200103',
    account_name: 'Beban Penyusutan Peralatan & Perlengkapan Kantor',
    debit_amount: 5818750,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 5818750,
    memo: 'Penyusutan bulanan peralatan kantor',
  },
  {
    id: 2,
    journal_voucher_id: 1,
    sequence: 2,
    account_id: 122, // Akumulasi Penyusutan Peralatan
    account_code: '1-2220003',
    account_name: 'Akm. Peny. Peralatan & Perlengkapan',
    debit_amount: 0,
    credit_amount: 5818750,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 5818750,
    memo: 'Akumulasi penyusutan peralatan kantor',
  },
  {
    id: 3,
    journal_voucher_id: 1,
    sequence: 3,
    account_id: 611, // Beban Penyusutan Kendaraan
    account_code: '6-1200102',
    account_name: 'Beban Penyusutan Kendaraan',
    debit_amount: 179666666.66,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 179666666.66,
    memo: 'Penyusutan bulanan kendaraan',
  },
  {
    id: 4,
    journal_voucher_id: 1,
    sequence: 4,
    account_id: 121, // Akumulasi Penyusutan Kendaraan
    account_code: '1-2220002',
    account_name: 'Akm. Peny. Kendaraan',
    debit_amount: 0,
    credit_amount: 179666666.66,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 179666666.66,
    memo: 'Akumulasi penyusutan kendaraan',
  },

  // === Journal 2: Prepaid Expense Adjustment ===
  {
    id: 5,
    journal_voucher_id: 2,
    sequence: 1,
    account_id: 601, // Beban Sewa
    account_code: '6-1100001',
    account_name: 'Beban Sewa Gedung',
    debit_amount: 25000000,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 25000000,
    memo: 'Amortisasi sewa dibayar dimuka',
  },
  {
    id: 6,
    journal_voucher_id: 2,
    sequence: 2,
    account_id: 116, // Sewa Dibayar Dimuka
    account_code: '1-1600001',
    account_name: 'Sewa Dibayar Dimuka',
    debit_amount: 0,
    credit_amount: 25000000,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 25000000,
    memo: 'Pengurangan sewa dibayar dimuka',
  },

  // === Journal 3: Unearned Revenue Adjustment ===
  {
    id: 7,
    journal_voucher_id: 3,
    sequence: 1,
    account_id: 225, // Pendapatan Diterima Dimuka
    account_code: '2-1400001',
    account_name: 'Pendapatan Diterima Dimuka',
    debit_amount: 15750000,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 15750000,
    memo: 'Pengakuan pendapatan',
  },
  {
    id: 8,
    journal_voucher_id: 3,
    sequence: 2,
    account_id: 401, // Pendapatan Jasa
    account_code: '4-1000001',
    account_name: 'Pendapatan Jasa',
    debit_amount: 0,
    credit_amount: 15750000,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 15750000,
    memo: 'Pendapatan jasa diakui',
  },

  // === Journal 4: Year-end Depreciation (Large) ===
  {
    id: 9,
    journal_voucher_id: 4,
    sequence: 1,
    account_id: 610, // Beban Penyusutan Bangunan
    account_code: '6-1200001',
    account_name: 'Beban Penyusutan Bangunan',
    debit_amount: 4500000000,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 4500000000,
    memo: 'Penyusutan tahun 2025',
  },
  {
    id: 10,
    journal_voucher_id: 4,
    sequence: 2,
    account_id: 120, // Akumulasi Penyusutan Bangunan
    account_code: '1-2220001',
    account_name: 'Akm. Peny. Bangunan',
    debit_amount: 0,
    credit_amount: 4500000000,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 4500000000,
    memo: 'Akumulasi penyusutan bangunan',
  },
  {
    id: 11,
    journal_voucher_id: 4,
    sequence: 3,
    account_id: 611,
    account_code: '6-1200102',
    account_name: 'Beban Penyusutan Kendaraan',
    debit_amount: 909366458.33,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 909366458.33,
    memo: 'Penyusutan kendaraan 2025',
  },
  {
    id: 12,
    journal_voucher_id: 4,
    sequence: 4,
    account_id: 121,
    account_code: '1-2220002',
    account_name: 'Akm. Peny. Kendaraan',
    debit_amount: 0,
    credit_amount: 909366458.33,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 909366458.33,
    memo: 'Akumulasi penyusutan kendaraan 2025',
  },

  // === Journal 5: Salary Accrual ===
  {
    id: 13,
    journal_voucher_id: 5,
    sequence: 1,
    account_id: 620, // Beban Gaji
    account_code: '6-2000001',
    account_name: 'Beban Gaji Karyawan',
    debit_amount: 150000000,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 150000000,
    memo: 'Beban gaji Januari',
  },
  {
    id: 14,
    journal_voucher_id: 5,
    sequence: 2,
    account_id: 621, // Beban Tunjangan
    account_code: '6-2000002',
    account_name: 'Beban Tunjangan Karyawan',
    debit_amount: 25000000,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 25000000,
    memo: 'Tunjangan bulanan',
  },
  {
    id: 15,
    journal_voucher_id: 5,
    sequence: 3,
    account_id: 230, // Hutang Gaji
    account_code: '2-1200001',
    account_name: 'Hutang Gaji',
    debit_amount: 0,
    credit_amount: 175000000,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 175000000,
    memo: 'Hutang gaji Januari',
  },

  // === Journal 6: Reclassification ===
  {
    id: 16,
    journal_voucher_id: 6,
    sequence: 1,
    account_id: 240, // Hutang Jangka Panjang
    account_code: '2-2000001',
    account_name: 'Hutang Bank Jangka Panjang',
    debit_amount: 500000000,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 500000000,
    memo: 'Reklasifikasi ke jangka pendek',
  },
  {
    id: 17,
    journal_voucher_id: 6,
    sequence: 2,
    account_id: 220, // Hutang Bank Jangka Pendek
    account_code: '2-1100001',
    account_name: 'Hutang Bank Jangka Pendek',
    debit_amount: 0,
    credit_amount: 500000000,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 500000000,
    memo: 'Bagian hutang jatuh tempo dalam 1 tahun',
  },

  // === Journal 7: Closing Entry ===
  {
    id: 18,
    journal_voucher_id: 7,
    sequence: 1,
    account_id: 401, // Pendapatan
    account_code: '4-1000001',
    account_name: 'Pendapatan Jasa',
    debit_amount: 2500000000,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 2500000000,
    memo: 'Penutupan pendapatan ke laba ditahan',
  },
  {
    id: 19,
    journal_voucher_id: 7,
    sequence: 2,
    account_id: 310, // Saldo Laba
    account_code: '3-2000001',
    account_name: 'Saldo Laba Ditahan',
    debit_amount: 0,
    credit_amount: 2500000000,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 2500000000,
    memo: 'Penambahan laba ditahan 2025',
  },

  // === Journal 8: Forex (Voided) ===
  {
    id: 20,
    journal_voucher_id: 8,
    sequence: 1,
    account_id: 701, // Pendapatan Selisih Kurs
    account_code: '7-1000001',
    account_name: 'Pendapatan Selisih Kurs',
    debit_amount: 0,
    credit_amount: 12500000,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 12500000,
    memo: 'Keuntungan selisih kurs',
  },
  {
    id: 21,
    journal_voucher_id: 8,
    sequence: 2,
    account_id: 111, // Kas
    account_code: '1-1100001',
    account_name: 'Kas',
    debit_amount: 12500000,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 12500000,
    memo: 'Penerimaan selisih kurs',
  },

  // === Journal 9: Revenue Recognition ===
  {
    id: 22,
    journal_voucher_id: 9,
    sequence: 1,
    account_id: 112, // Piutang Usaha
    account_code: '1-1300001',
    account_name: 'Piutang Usaha',
    debit_amount: 87500000,
    credit_amount: 0,
    subsidiary_type: 'CUSTOMER',
    subsidiary_id: 1, // Customer ID
    subsidiary_name: 'PT ABC Customer',
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 87500000,
    memo: 'Pendapatan jasa Januari',
  },
  {
    id: 23,
    journal_voucher_id: 9,
    sequence: 2,
    account_id: 401,
    account_code: '4-1000001',
    account_name: 'Pendapatan Jasa',
    debit_amount: 0,
    credit_amount: 87500000,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 87500000,
    memo: 'Pengakuan pendapatan',
  },

  // === Journal 10: Tax Adjustment ===
  {
    id: 24,
    journal_voucher_id: 10,
    sequence: 1,
    account_id: 631, // Beban Pajak
    account_code: '6-3100001',
    account_name: 'Beban Pajak Penghasilan',
    debit_amount: 8750000,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 8750000,
    memo: 'Koreksi pajak',
  },
  {
    id: 25,
    journal_voucher_id: 10,
    sequence: 2,
    account_id: 235, // Hutang Pajak
    account_code: '2-1500001',
    account_name: 'Hutang Pajak',
    debit_amount: 0,
    credit_amount: 8750000,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 8750000,
    memo: 'Hutang pajak penghasilan',
  },

  // === Journal 11: Deleted Entry ===
  {
    id: 26,
    journal_voucher_id: 11,
    sequence: 1,
    account_id: 111,
    account_code: '1-1100001',
    account_name: 'Kas',
    debit_amount: 5000000,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 5000000,
    memo: 'Entry dihapus',
  },
  {
    id: 27,
    journal_voucher_id: 11,
    sequence: 2,
    account_id: 401,
    account_code: '4-1000001',
    account_name: 'Pendapatan Jasa',
    debit_amount: 0,
    credit_amount: 5000000,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 5000000,
    memo: 'Entry dihapus',
  },

  // === Journal 100: PEU - Period End Unrealized Gain/Loss (Revaluation) ===
  {
    id: 1000,
    journal_voucher_id: 100,
    sequence: 1,
    account_id: 113, // Bank USD
    account_code: '1-1100002',
    account_name: 'Bank USD',
    debit_amount: 0,
    credit_amount: 2000000,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 2000000,
    memo: 'Revaluasi kurs USD: Rugi selisih kurs',
  },
  {
    id: 1001,
    journal_voucher_id: 100,
    sequence: 2,
    account_id: 114, // Bank SGD
    account_code: '1-1100003',
    account_name: 'Bank SGD',
    debit_amount: 0,
    credit_amount: 500000,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 500000,
    memo: 'Revaluasi kurs SGD: Rugi selisih kurs',
  },
  {
    id: 1002,
    journal_voucher_id: 100,
    sequence: 3,
    account_id: 701, // Rugi Selisih Kurs
    account_code: '7-1000002',
    account_name: 'Rugi Selisih Kurs',
    debit_amount: 2500000,
    credit_amount: 0,
    subsidiary_type: null,
    subsidiary_id: null,
    currency_id: 50,
    exchange_rate: 1,
    prime_amount: 2500000,
    memo: 'Pengakuan rugi selisih kurs periode Januari 2026',
  },
];
