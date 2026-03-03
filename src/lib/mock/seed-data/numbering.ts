/**
 * Mock Data - Numbering Seed Data
 * Based on Accurate.id transaction numbering structure
 * Implements Header (Numbering), Detail (Format), and Counter (History) tables
 */

// ============================================================================
// TYPES & ENUMS
// ============================================================================

/**
 * Auto Number Type - Determines when counter resets
 * M = Monthly (Reset every month)
 * Y = Yearly (Reset every year)
 * C = Continuous (Never reset)
 * D = Daily (Reset every day)
 */
export type AutoNumberType = 'M' | 'Y' | 'C' | 'D';

export const AUTO_NUMBER_TYPE_LABELS: Record<AutoNumberType, string> = {
  M: 'Reset Setiap Bulan',
  Y: 'Reset Setiap Tahun',
  C: 'Tidak Reset (Continuous)',
  D: 'Reset Setiap Hari',
};

/**
 * Component types for format builder
 */
export type NumberingComponentType =
  | 'STATIC_TEXT'
  | 'YEAR'
  | 'YEAR_SHORT' // 2 digit year
  | 'MONTH'
  | 'MONTH_ROMAN'
  | 'DAY'
  | 'COUNTER';

export const COMPONENT_TYPE_LABELS: Record<NumberingComponentType, string> = {
  STATIC_TEXT: 'Teks Tetap',
  YEAR: 'Tahun (4 Digit)',
  YEAR_SHORT: 'Tahun (2 Digit)',
  MONTH: 'Bulan (2 Digit)',
  MONTH_ROMAN: 'Bulan (Romawi)',
  DAY: 'Tanggal (2 Digit)',
  COUNTER: 'Nomor Urut',
};

export const COMPONENT_TYPE_PREVIEWS: Record<NumberingComponentType, string> = {
  STATIC_TEXT: 'ABC',
  YEAR: '2026',
  YEAR_SHORT: '26',
  MONTH: '01',
  MONTH_ROMAN: 'I',
  DAY: '16',
  COUNTER: '00001',
};

// ============================================================================
// INTERFACES
// ============================================================================

/**
 * Header table - Main numbering configuration
 */
export interface Numbering {
  id: number;
  name: string;
  transaction_type: string; // FK to TransactionType.id (e.g., 'BVC', 'SI')
  auto_number_type: AutoNumberType;
  counter_digit: number; // Default 5 (00001)
  used_all_user: boolean;
  is_suspended: boolean;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  // Computed/joined fields for display
  format_preview?: string;
  detail_list?: NumberingDetail[];
  counter_list?: NumberingCounter[];
}

/**
 * Detail table - Format components (each row is a component)
 */
export interface NumberingDetail {
  id: number;
  numbering_id: number; // FK to Numbering.id
  sequence: number; // Order of component (1, 2, 3...)
  component_type: NumberingComponentType;
  static_value: string | null; // Value if type is STATIC_TEXT
}

/**
 * Counter table - Period tracking for reset logic
 */
export interface NumberingCounter {
  id: number;
  numbering_id: number; // FK to Numbering.id
  period_year: number | null;
  period_month: number | null;
  period_day: number | null;
  last_position: number; // Last used counter value
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Convert month number to Roman numeral
 */
export function monthToRoman(month: number): string {
  const romans = [
    'I',
    'II',
    'III',
    'IV',
    'V',
    'VI',
    'VII',
    'VIII',
    'IX',
    'X',
    'XI',
    'XII',
  ];
  return romans[month - 1] || '';
}

/**
 * Generate number string based on format details
 */
export function generateNumberPreview(
  details: NumberingDetail[],
  counterDigit: number,
  date: Date = new Date(),
  counterValue: number = 1,
): string {
  const sortedDetails = [...details].sort((a, b) => a.sequence - b.sequence);

  return sortedDetails
    .map(detail => {
      switch (detail.component_type) {
        case 'STATIC_TEXT':
          return detail.static_value || '';
        case 'YEAR':
          return String(date.getFullYear());
        case 'YEAR_SHORT':
          return String(date.getFullYear()).slice(-2);
        case 'MONTH':
          return String(date.getMonth() + 1).padStart(2, '0');
        case 'MONTH_ROMAN':
          return monthToRoman(date.getMonth() + 1);
        case 'DAY':
          return String(date.getDate()).padStart(2, '0');
        case 'COUNTER':
          return String(counterValue).padStart(counterDigit, '0');
        default:
          return '';
      }
    })
    .join('');
}

// ============================================================================
// SEED DATA
// ============================================================================

const NOW = '2024-01-01T00:00:00.000Z';

/**
 * Numbering Header Seed Data
 */
export const NUMBERING_SEED_DATA: Numbering[] = [
  // --- KELOMPOK KAS & BANK (BVC) ---
  {
    id: 97,
    name: 'Bank BCA IDR Jakarta (069-773-3993)',
    transaction_type: 'BVC',
    auto_number_type: 'M',
    counter_digit: 5,
    used_all_user: true,
    is_suspended: false,
    is_deleted: false,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: 106,
    name: 'Bank BCA IDR Surabaya (388-308-3993)',
    transaction_type: 'BVC',
    auto_number_type: 'M',
    counter_digit: 5,
    used_all_user: true,
    is_suspended: false,
    is_deleted: false,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: 99,
    name: 'Bank BCA SGD Jakarta (157-375-3993)',
    transaction_type: 'BVC',
    auto_number_type: 'M',
    counter_digit: 5,
    used_all_user: true,
    is_suspended: false,
    is_deleted: false,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: 98,
    name: 'Bank BCA USD Jakarta (273-846-4723)',
    transaction_type: 'BVC',
    auto_number_type: 'M',
    counter_digit: 5,
    used_all_user: true,
    is_suspended: false,
    is_deleted: false,
    created_at: NOW,
    updated_at: NOW,
  },

  // --- KELOMPOK ASET TETAP ---
  {
    id: 70,
    name: 'Aset Tetap',
    transaction_type: 'FAA',
    auto_number_type: 'M',
    counter_digit: 5,
    used_all_user: true,
    is_suspended: false,
    is_deleted: false,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: 72,
    name: 'Disposisi Aset Tetap',
    transaction_type: 'FAD',
    auto_number_type: 'M',
    counter_digit: 5,
    used_all_user: true,
    is_suspended: false,
    is_deleted: false,
    created_at: NOW,
    updated_at: NOW,
  },

  // --- KELOMPOK PROYEK & PERSEDIAAN ---
  {
    id: 101966,
    name: 'Alokasi Bahan Proyek',
    transaction_type: 'MAL',
    auto_number_type: 'M',
    counter_digit: 5,
    used_all_user: true,
    is_suspended: false,
    is_deleted: false,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: 74,
    name: 'Barang & Jasa',
    transaction_type: 'ITM',
    auto_number_type: 'C',
    counter_digit: 5,
    used_all_user: true,
    is_suspended: false,
    is_deleted: false,
    created_at: NOW,
    updated_at: NOW,
  },

  // --- KELOMPOK PERPAJAKAN ---
  {
    id: 1753,
    name: 'Bukti Potong PPh Ps.21',
    transaction_type: 'P21',
    auto_number_type: 'M',
    counter_digit: 5,
    used_all_user: true,
    is_suspended: false,
    is_deleted: false,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: 87,
    name: 'Bukti Potong PPh23',
    transaction_type: 'PPT',
    auto_number_type: 'M',
    counter_digit: 5,
    used_all_user: true,
    is_suspended: false,
    is_deleted: false,
    created_at: NOW,
    updated_at: NOW,
  },

  // --- STANDARD TRANSACTIONS ---
  {
    id: 1001,
    name: 'Faktur Penjualan',
    transaction_type: 'SI',
    auto_number_type: 'M',
    counter_digit: 5,
    used_all_user: true,
    is_suspended: false,
    is_deleted: false,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: 1002,
    name: 'Jurnal Umum',
    transaction_type: 'JV',
    auto_number_type: 'M',
    counter_digit: 5,
    used_all_user: true,
    is_suspended: false,
    is_deleted: false,
    created_at: NOW,
    updated_at: NOW,
  },
];

/**
 * Numbering Detail Seed Data (Format Components)
 */
export const NUMBERING_DETAIL_SEED_DATA: NumberingDetail[] = [
  // --- ID 97: Bank BCA IDR Jakarta ---
  {
    id: 1,
    numbering_id: 97,
    sequence: 1,
    component_type: 'STATIC_TEXT',
    static_value: '111.102-01',
  },
  {
    id: 2,
    numbering_id: 97,
    sequence: 2,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 3,
    numbering_id: 97,
    sequence: 3,
    component_type: 'YEAR',
    static_value: null,
  },
  {
    id: 4,
    numbering_id: 97,
    sequence: 4,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 5,
    numbering_id: 97,
    sequence: 5,
    component_type: 'MONTH',
    static_value: null,
  },
  {
    id: 6,
    numbering_id: 97,
    sequence: 6,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 7,
    numbering_id: 97,
    sequence: 7,
    component_type: 'COUNTER',
    static_value: null,
  },

  // --- ID 106: Bank BCA IDR Surabaya ---
  {
    id: 8,
    numbering_id: 106,
    sequence: 1,
    component_type: 'STATIC_TEXT',
    static_value: '111.202-01',
  },
  {
    id: 9,
    numbering_id: 106,
    sequence: 2,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 10,
    numbering_id: 106,
    sequence: 3,
    component_type: 'YEAR',
    static_value: null,
  },
  {
    id: 11,
    numbering_id: 106,
    sequence: 4,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 12,
    numbering_id: 106,
    sequence: 5,
    component_type: 'MONTH',
    static_value: null,
  },
  {
    id: 13,
    numbering_id: 106,
    sequence: 6,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 14,
    numbering_id: 106,
    sequence: 7,
    component_type: 'COUNTER',
    static_value: null,
  },

  // --- ID 99: Bank BCA SGD Jakarta ---
  {
    id: 15,
    numbering_id: 99,
    sequence: 1,
    component_type: 'STATIC_TEXT',
    static_value: '111.102-03',
  },
  {
    id: 16,
    numbering_id: 99,
    sequence: 2,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 17,
    numbering_id: 99,
    sequence: 3,
    component_type: 'YEAR',
    static_value: null,
  },
  {
    id: 18,
    numbering_id: 99,
    sequence: 4,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 19,
    numbering_id: 99,
    sequence: 5,
    component_type: 'MONTH',
    static_value: null,
  },
  {
    id: 20,
    numbering_id: 99,
    sequence: 6,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 21,
    numbering_id: 99,
    sequence: 7,
    component_type: 'COUNTER',
    static_value: null,
  },

  // --- ID 70: Aset Tetap ---
  {
    id: 22,
    numbering_id: 70,
    sequence: 1,
    component_type: 'STATIC_TEXT',
    static_value: 'FA.',
  },
  {
    id: 23,
    numbering_id: 70,
    sequence: 2,
    component_type: 'YEAR',
    static_value: null,
  },
  {
    id: 24,
    numbering_id: 70,
    sequence: 3,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 25,
    numbering_id: 70,
    sequence: 4,
    component_type: 'MONTH',
    static_value: null,
  },
  {
    id: 26,
    numbering_id: 70,
    sequence: 5,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 27,
    numbering_id: 70,
    sequence: 6,
    component_type: 'COUNTER',
    static_value: null,
  },

  // --- ID 101966: Alokasi Bahan Proyek ---
  {
    id: 28,
    numbering_id: 101966,
    sequence: 1,
    component_type: 'STATIC_TEXT',
    static_value: 'MAL/',
  },
  {
    id: 29,
    numbering_id: 101966,
    sequence: 2,
    component_type: 'YEAR',
    static_value: null,
  },
  {
    id: 30,
    numbering_id: 101966,
    sequence: 3,
    component_type: 'STATIC_TEXT',
    static_value: '/',
  },
  {
    id: 31,
    numbering_id: 101966,
    sequence: 4,
    component_type: 'COUNTER',
    static_value: null,
  },

  // --- ID 1753: PPh 21 ---
  {
    id: 32,
    numbering_id: 1753,
    sequence: 1,
    component_type: 'STATIC_TEXT',
    static_value: 'P21.',
  },
  {
    id: 33,
    numbering_id: 1753,
    sequence: 2,
    component_type: 'YEAR',
    static_value: null,
  },
  {
    id: 34,
    numbering_id: 1753,
    sequence: 3,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 35,
    numbering_id: 1753,
    sequence: 4,
    component_type: 'COUNTER',
    static_value: null,
  },

  // --- ID 1001: Faktur Penjualan ---
  {
    id: 36,
    numbering_id: 1001,
    sequence: 1,
    component_type: 'STATIC_TEXT',
    static_value: 'SI.',
  },
  {
    id: 37,
    numbering_id: 1001,
    sequence: 2,
    component_type: 'YEAR',
    static_value: null,
  },
  {
    id: 38,
    numbering_id: 1001,
    sequence: 3,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 39,
    numbering_id: 1001,
    sequence: 4,
    component_type: 'MONTH',
    static_value: null,
  },
  {
    id: 40,
    numbering_id: 1001,
    sequence: 5,
    component_type: 'STATIC_TEXT',
    static_value: '.',
  },
  {
    id: 41,
    numbering_id: 1001,
    sequence: 6,
    component_type: 'COUNTER',
    static_value: null,
  },
];

/**
 * Numbering Counter Seed Data (Period History)
 */
export const NUMBERING_COUNTER_SEED_DATA: NumberingCounter[] = [
  // --- Histori ID 97 (Bank BCA IDR Jakarta) ---
  {
    id: 1,
    numbering_id: 97,
    period_year: 2017,
    period_month: 2,
    period_day: null,
    last_position: 3,
  },
  {
    id: 2,
    numbering_id: 97,
    period_year: 2017,
    period_month: 1,
    period_day: null,
    last_position: 1,
  },
  {
    id: 3,
    numbering_id: 97,
    period_year: 2016,
    period_month: 12,
    period_day: null,
    last_position: 7,
  },
  {
    id: 4,
    numbering_id: 97,
    period_year: 2016,
    period_month: 11,
    period_day: null,
    last_position: 5,
  },
  {
    id: 5,
    numbering_id: 97,
    period_year: 2016,
    period_month: 10,
    period_day: null,
    last_position: 4,
  },
  {
    id: 6,
    numbering_id: 97,
    period_year: 2026,
    period_month: 1,
    period_day: null,
    last_position: 12,
  },

  // --- ID 106 (Bank BCA IDR Surabaya) ---
  {
    id: 7,
    numbering_id: 106,
    period_year: 2026,
    period_month: 1,
    period_day: null,
    last_position: 5,
  },

  // --- ID 70 (Aset Tetap) ---
  {
    id: 8,
    numbering_id: 70,
    period_year: 2026,
    period_month: 1,
    period_day: null,
    last_position: 2,
  },

  // --- ID 1001 (Sales Invoice) ---
  {
    id: 9,
    numbering_id: 1001,
    period_year: 2026,
    period_month: 1,
    period_day: null,
    last_position: 150,
  },
];

// ============================================================================
// COLLECTION KEYS
// ============================================================================

export const NUMBERING_COLLECTION_KEY = 'numberings';
export const NUMBERING_DETAIL_COLLECTION_KEY = 'numbering_details';
export const NUMBERING_COUNTER_COLLECTION_KEY = 'numbering_counters';
