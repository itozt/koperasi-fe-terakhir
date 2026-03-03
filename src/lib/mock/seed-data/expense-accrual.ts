/**
 * Mock Data - Expense Accrual Seed Data
 * Based on Accurate.id expense accrual structure
 * Implements Header (ExpenseAccrual) and Detail (ExpenseAccrualDetail) tables
 */

// ============================================================================
// TYPES & ENUMS
// ============================================================================

/**
 * Expense Accrual Status
 * ON_PROCESS = Belum Lunas (Unpaid)
 * PARTIALLY_PAID = Sebagian Dibayar
 * FULL_PAID = Terbayar Penuh
 */
export type ExpenseAccrualStatus =
  | 'ON_PROCESS'
  | 'PARTIALLY_PAID'
  | 'FULL_PAID';

/**
 * Approval Status
 */
export type ApprovalStatus = 'DRAFT' | 'APPROVED';

export interface Attachment {
  id: string;
  name: string;
  url: string;
  size?: number;
  type?: string;
  uploaded_at?: string;
}

// ============================================================================
// INTERFACES
// ============================================================================

/**
 * Header table - Main expense accrual transaction
 */
export interface ExpenseAccrual {
  id: number;
  transaction_number: string; // e.g., "EXP.2026.01.00001"
  trans_date: string; // ISO date
  due_date: string; // ISO date

  // Accounts
  expense_payable_account_id: number; // FK to COA (LIABILITY type)

  // Currency
  currency_id: number; // Default 50 (IDR)
  exchange_rate: number; // Default 1

  // Amounts
  total_amount: number;
  paid_amount: number; // Updated by payment module

  // Status
  status: ExpenseAccrualStatus;
  approval_status: ApprovalStatus;

  // Meta
  description: string | null;
  is_deleted: boolean;
  is_suspended: boolean; // Optional, for consistency with COA/Numbering
  created_by: number;
  created_at: string;
  updated_at: string;

  // Attachments
  attachments?: Attachment[];

  // Computed (for UI display)
  detail_list?: ExpenseAccrualDetail[];
  expense_payable?: unknown; // Joined COA data
}

/**
 * Detail table - Expense line items
 */
export interface ExpenseAccrualDetail {
  id: number;
  expense_accrual_id: number; // FK to ExpenseAccrual
  sequence: number; // Row order
  account_id: number; // FK to COA (EXPENSE/COGS type)
  amount: number;
  memo: string | null; // Line note
}

// ============================================================================
// COLLECTION KEYS
// ============================================================================

export const EXPENSE_ACCRUAL_COLLECTION_KEY = 'expense_accrual';
export const EXPENSE_ACCRUAL_DETAIL_COLLECTION_KEY = 'expense_accrual_detail';

// ============================================================================
// SEED DATA - HEADERS
// ============================================================================

export const EXPENSE_ACCRUAL_SEED_DATA: ExpenseAccrual[] = [
  {
    id: 1,
    transaction_number: 'EXP.2026.01.00001',
    trans_date: '2026-01-10',
    due_date: '2026-01-20',
    expense_payable_account_id: 225, // Hutang Usaha (from COA seed)
    currency_id: 50,
    exchange_rate: 1,
    total_amount: 52500000,
    paid_amount: 0,
    status: 'ON_PROCESS',
    approval_status: 'APPROVED',
    description: 'Tagihan Listrik Januari 2026',
    is_deleted: false,
    is_suspended: false,
    created_by: 1,
    created_at: '2026-01-10T08:00:00Z',
    updated_at: '2026-01-10T08:00:00Z',
    attachments: [
      {
        id: 'att-001',
        name: 'Invoice-PLN-Jan2026.pdf',
        url: 'https://example.com/invoice-pln.pdf',
        size: 1024000,
        type: 'application/pdf',
        uploaded_at: '2026-01-10T08:05:00Z',
      },
    ],
  },
  {
    id: 2,
    transaction_number: 'EXP.2026.01.00002',
    trans_date: '2026-01-12',
    due_date: '2026-01-22',
    expense_payable_account_id: 225,
    currency_id: 50,
    exchange_rate: 1,
    total_amount: 86250000,
    paid_amount: 43125000,
    status: 'PARTIALLY_PAID',
    approval_status: 'APPROVED',
    description: 'Tagihan Air dan Telepon',
    is_deleted: false,
    is_suspended: false,
    created_by: 1,
    created_at: '2026-01-12T09:00:00Z',
    updated_at: '2026-01-15T14:30:00Z',
    attachments: [
      {
        id: 'att-002',
        name: 'Tagihan-PDAM-Jan2026.jpg',
        url: 'https://example.com/pdam.jpg',
        size: 512000,
        type: 'image/jpeg',
        uploaded_at: '2026-01-12T09:10:00Z',
      },
      {
        id: 'att-003',
        name: 'Indihome-Jan2026.pdf',
        url: 'https://example.com/indihome.pdf',
        size: 2048000,
        type: 'application/pdf',
        uploaded_at: '2026-01-12T09:11:00Z',
      },
    ],
  },
  {
    id: 3,
    transaction_number: 'EXP.2025.12.00015',
    trans_date: '2025-12-20',
    due_date: '2026-01-05',
    expense_payable_account_id: 225,
    currency_id: 50,
    exchange_rate: 1,
    total_amount: 100000000,
    paid_amount: 100000000,
    status: 'FULL_PAID',
    approval_status: 'APPROVED',
    description: 'Sewa Kantor Desember 2025',
    is_deleted: false,
    is_suspended: false,
    created_by: 1,
    created_at: '2025-12-20T10:00:00Z',
    updated_at: '2026-01-06T11:00:00Z',
    attachments: [
      {
        id: 'att-004',
        name: 'Kontrak-Sewa-2026.pdf',
        url: 'https://example.com/kontrak.pdf',
        size: 5242880,
        type: 'application/pdf',
        uploaded_at: '2025-12-20T10:00:00Z',
      },
    ],
  },
  {
    id: 4,
    transaction_number: 'EXP.2026.01.00003',
    trans_date: '2026-01-14',
    due_date: '2026-01-24',
    expense_payable_account_id: 225,
    currency_id: 50,
    exchange_rate: 1,
    total_amount: 75000000,
    paid_amount: 0,
    status: 'ON_PROCESS',
    approval_status: 'APPROVED',
    description: 'Beban Bunga Pinjaman Bank',
    is_deleted: false,
    is_suspended: false,
    created_by: 1,
    created_at: '2026-01-14T11:00:00Z',
    updated_at: '2026-01-14T11:00:00Z',
  },
  {
    id: 5,
    transaction_number: 'EXP.2026.01.00004',
    trans_date: '2026-01-15',
    due_date: '2026-01-25',
    expense_payable_account_id: 225,
    currency_id: 50,
    exchange_rate: 1,
    total_amount: 25000000,
    paid_amount: 25000000,
    status: 'FULL_PAID',
    approval_status: 'APPROVED',
    description: null,
    is_deleted: false,
    is_suspended: false,
    created_by: 1,
    created_at: '2026-01-15T13:00:00Z',
    updated_at: '2026-01-16T10:00:00Z',
  },
  {
    id: 6,
    transaction_number: 'EXP.2026.01.00005',
    trans_date: '2026-01-16',
    due_date: '2026-01-26',
    expense_payable_account_id: 225,
    currency_id: 50,
    exchange_rate: 1,
    total_amount: 15000000,
    paid_amount: 5000000,
    status: 'PARTIALLY_PAID',
    approval_status: 'APPROVED',
    description: 'Biaya Pemeliharaan Gedung',
    is_deleted: false,
    is_suspended: false,
    created_by: 1,
    created_at: '2026-01-16T14:00:00Z',
    updated_at: '2026-01-16T16:00:00Z',
  },
  {
    id: 7,
    transaction_number: 'EXP.2025.12.00014',
    trans_date: '2025-12-28',
    due_date: '2026-01-10',
    expense_payable_account_id: 225,
    currency_id: 50,
    exchange_rate: 1,
    total_amount: 50000000,
    paid_amount: 0,
    status: 'ON_PROCESS',
    approval_status: 'DRAFT',
    description: 'Biaya Konsultan IT',
    is_deleted: false,
    is_suspended: false,
    created_by: 1,
    created_at: '2025-12-28T09:00:00Z',
    updated_at: '2025-12-28T09:00:00Z',
  },
  {
    id: 8,
    transaction_number: 'EXP.2026.01.00006',
    trans_date: '2026-01-05',
    due_date: '2026-01-15',
    expense_payable_account_id: 225,
    currency_id: 50,
    exchange_rate: 1,
    total_amount: 30000000,
    paid_amount: 0,
    status: 'ON_PROCESS',
    approval_status: 'APPROVED',
    description: 'Biaya Iklan dan Promosi',
    is_deleted: true, // Deleted example
    is_suspended: false,
    created_by: 1,
    created_at: '2026-01-05T10:00:00Z',
    updated_at: '2026-01-05T12:00:00Z',
  },
  {
    id: 9,
    transaction_number: 'EXP.2025.11.00020',
    trans_date: '2025-11-30',
    due_date: '2025-12-15',
    expense_payable_account_id: 225,
    currency_id: 50,
    exchange_rate: 1,
    total_amount: 120000000,
    paid_amount: 120000000,
    status: 'FULL_PAID',
    approval_status: 'APPROVED',
    description: 'Gaji Karyawan November 2025',
    is_deleted: false,
    is_suspended: false,
    created_by: 1,
    created_at: '2025-11-30T08:00:00Z',
    updated_at: '2025-12-10T15:00:00Z',
  },
  {
    id: 10,
    transaction_number: 'EXP.2026.01.00007',
    trans_date: '2026-01-08',
    due_date: '2026-01-18',
    expense_payable_account_id: 225,
    currency_id: 50,
    exchange_rate: 1,
    total_amount: 18000000,
    paid_amount: 9000000,
    status: 'PARTIALLY_PAID',
    approval_status: 'APPROVED',
    description: 'Biaya Transportasi dan Logistik',
    is_deleted: false,
    is_suspended: false,
    created_by: 1,
    created_at: '2026-01-08T11:00:00Z',
    updated_at: '2026-01-12T09:00:00Z',
  },
];

// ============================================================================
// SEED DATA - DETAILS
// ============================================================================

export const EXPENSE_ACCRUAL_DETAIL_SEED_DATA: ExpenseAccrualDetail[] = [
  // Details for ID 1 (Listrik)
  {
    id: 1,
    expense_accrual_id: 1,
    sequence: 1,
    account_id: 324,
    amount: 52500000,
    memo: 'Beban Listrik Pabrik',
  },

  // Details for ID 2 (Air dan Telepon - 2 lines)
  {
    id: 2,
    expense_accrual_id: 2,
    sequence: 1,
    account_id: 324,
    amount: 50000000,
    memo: 'Beban Air PAM',
  },
  {
    id: 3,
    expense_accrual_id: 2,
    sequence: 2,
    account_id: 326,
    amount: 36250000,
    memo: 'Beban Telepon dan Internet',
  },

  // Details for ID 3 (Sewa)
  {
    id: 4,
    expense_accrual_id: 3,
    sequence: 1,
    account_id: 328,
    amount: 100000000,
    memo: 'Sewa Gedung Kantor Desember',
  },

  // Details for ID 4 (Bunga Pinjaman)
  {
    id: 5,
    expense_accrual_id: 4,
    sequence: 1,
    account_id: 373,
    amount: 75000000,
    memo: 'Bunga Pinjam Bank BCA',
  },

  // Details for ID 5 (Multiple lines)
  {
    id: 6,
    expense_accrual_id: 5,
    sequence: 1,
    account_id: 324,
    amount: 15000000,
    memo: 'Beban Bahan Bakar',
  },
  {
    id: 7,
    expense_accrual_id: 5,
    sequence: 2,
    account_id: 326,
    amount: 10000000,
    memo: 'Beban Perlengkapan Kantor',
  },

  // Details for ID 6
  {
    id: 8,
    expense_accrual_id: 6,
    sequence: 1,
    account_id: 328,
    amount: 15000000,
    memo: 'Pemeliharaan AC dan Lift',
  },

  // Details for ID 7
  {
    id: 9,
    expense_accrual_id: 7,
    sequence: 1,
    account_id: 330,
    amount: 50000000,
    memo: 'Konsultan Sistem ERP',
  },

  // Details for ID 8 (Deleted)
  {
    id: 10,
    expense_accrual_id: 8,
    sequence: 1,
    account_id: 332,
    amount: 30000000,
    memo: 'Iklan Media Sosial',
  },

  // Details for ID 9 (Gaji)
  {
    id: 11,
    expense_accrual_id: 9,
    sequence: 1,
    account_id: 320,
    amount: 120000000,
    memo: null,
  },

  // Details for ID 10 (Transportasi - 2 lines)
  {
    id: 12,
    expense_accrual_id: 10,
    sequence: 1,
    account_id: 334,
    amount: 12000000,
    memo: 'Ongkos Kirim Barang',
  },
  {
    id: 13,
    expense_accrual_id: 10,
    sequence: 2,
    account_id: 334,
    amount: 6000000,
    memo: 'Biaya Bongkar Muat',
  },
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Enrich ExpenseAccrual with details
 */
export function enrichExpenseAccrualWithDetails(
  expenseAccrual: ExpenseAccrual,
  details: ExpenseAccrualDetail[],
): ExpenseAccrual {
  const relatedDetails = details
    .filter(d => d.expense_accrual_id === expenseAccrual.id)
    .sort((a, b) => a.sequence - b.sequence);

  return {
    ...expenseAccrual,
    detail_list: relatedDetails,
  };
}

/**
 * Calculate remaining balance (unpaid amount)
 */
export function calculateBalance(expenseAccrual: ExpenseAccrual): number {
  return expenseAccrual.total_amount - expenseAccrual.paid_amount;
}

/**
 * Get status label in Indonesian
 */
export function getStatusLabel(status: ExpenseAccrualStatus): string {
  const labels: Record<ExpenseAccrualStatus, string> = {
    ON_PROCESS: 'Sedang Diproses',
    PARTIALLY_PAID: 'Sebagian Dibayar',
    FULL_PAID: 'Terbayar',
  };
  return labels[status];
}

/**
 * Get approval status label in Indonesian
 */
export function getApprovalStatusLabel(status: ApprovalStatus): string {
  const labels: Record<ApprovalStatus, string> = {
    DRAFT: 'Draft',
    APPROVED: 'Disetujui',
  };
  return labels[status];
}
