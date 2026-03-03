/**
 * Mock Data Seed: Trial Balance Report
 * Neraca Percobaan - 6 columns format (Opening/Mutation/Closing with Debit/Credit split)
 * Different from GL Summary: Separate Debit/Credit columns instead of net values
 */

export interface TrialBalanceAccount {
  accountId: number;
  accountCode: string;
  accountName: string;
  isHeader: boolean;
  level: number;
  openingDebit: number;
  openingCredit: number;
  mutationDebit: number;
  mutationCredit: number;
  closingDebit: number;
  closingCredit: number;
}

export interface TrialBalanceGrandTotal {
  totalOpeningDebit: number;
  totalOpeningCredit: number;
  totalMutationDebit: number;
  totalMutationCredit: number;
  totalClosingDebit: number;
  totalClosingCredit: number;
}

export interface TrialBalanceReport {
  reportInfo: {
    reportName: string;
    companyName: string;
    period: string;
    currency: string;
  };
  trialBalanceData: TrialBalanceAccount[];
  grandTotal: TrialBalanceGrandTotal;
}

// Mock data matching the specification with balanced totals
export const TRIAL_BALANCE_MOCK: TrialBalanceReport = {
  reportInfo: {
    reportName: 'Neraca Percobaan',
    companyName: 'PT MAJU MUNDUR SEJAHTERA',
    period: '01 Januari 2026 s/d 31 Januari 2026',
    currency: 'IDR',
  },
  trialBalanceData: [
    // === ASSETS ===
    {
      accountId: 110,
      accountCode: '1100',
      accountName: 'KAS & BANK',
      isHeader: true,
      level: 0,
      openingDebit: 150000000,
      openingCredit: 0,
      mutationDebit: 50000000,
      mutationCredit: 20000000,
      closingDebit: 180000000,
      closingCredit: 0,
    },
    {
      accountId: 111,
      accountCode: '1101.01',
      accountName: 'Kas Kecil',
      isHeader: false,
      level: 1,
      openingDebit: 5000000,
      openingCredit: 0,
      mutationDebit: 10000000,
      mutationCredit: 8000000,
      closingDebit: 7000000,
      closingCredit: 0,
    },
    {
      accountId: 112,
      accountCode: '1101.02',
      accountName: 'Bank BCA',
      isHeader: false,
      level: 1,
      openingDebit: 145000000,
      openingCredit: 0,
      mutationDebit: 40000000,
      mutationCredit: 12000000,
      closingDebit: 173000000,
      closingCredit: 0,
    },

    // === LIABILITIES ===
    {
      accountId: 210,
      accountCode: '2100',
      accountName: 'KEWAJIBAN LANCAR',
      isHeader: true,
      level: 0,
      openingDebit: 0,
      openingCredit: 50000000,
      mutationDebit: 20000000,
      mutationCredit: 10000000,
      closingDebit: 0,
      closingCredit: 40000000,
    },
    {
      accountId: 211,
      accountCode: '2101.01',
      accountName: 'Hutang Usaha',
      isHeader: false,
      level: 1,
      openingDebit: 0,
      openingCredit: 50000000,
      mutationDebit: 20000000,
      mutationCredit: 10000000,
      closingDebit: 0,
      closingCredit: 40000000,
    },

    // === EQUITY ===
    {
      accountId: 310,
      accountCode: '3100',
      accountName: 'MODAL',
      isHeader: true,
      level: 0,
      openingDebit: 0,
      openingCredit: 100000000,
      mutationDebit: 0,
      mutationCredit: 0,
      closingDebit: 0,
      closingCredit: 100000000,
    },
    {
      accountId: 311,
      accountCode: '3101.01',
      accountName: 'Modal Disetor',
      isHeader: false,
      level: 1,
      openingDebit: 0,
      openingCredit: 100000000,
      mutationDebit: 0,
      mutationCredit: 0,
      closingDebit: 0,
      closingCredit: 100000000,
    },

    // === REVENUE ===
    {
      accountId: 410,
      accountCode: '4100',
      accountName: 'PENDAPATAN',
      isHeader: true,
      level: 0,
      openingDebit: 0,
      openingCredit: 0,
      mutationDebit: 0,
      mutationCredit: 60000000,
      closingDebit: 0,
      closingCredit: 60000000,
    },
    {
      accountId: 411,
      accountCode: '4101.01',
      accountName: 'Penjualan Barang',
      isHeader: false,
      level: 1,
      openingDebit: 0,
      openingCredit: 0,
      mutationDebit: 0,
      mutationCredit: 60000000,
      closingDebit: 0,
      closingCredit: 60000000,
    },

    // === EXPENSES ===
    {
      accountId: 610,
      accountCode: '6100',
      accountName: 'BEBAN OPERASIONAL',
      isHeader: true,
      level: 0,
      openingDebit: 0,
      openingCredit: 0,
      mutationDebit: 10000000,
      mutationCredit: 0,
      closingDebit: 10000000,
      closingCredit: 0,
    },
    {
      accountId: 611,
      accountCode: '6101.01',
      accountName: 'Beban Gaji',
      isHeader: false,
      level: 1,
      openingDebit: 0,
      openingCredit: 0,
      mutationDebit: 8000000,
      mutationCredit: 0,
      closingDebit: 8000000,
      closingCredit: 0,
    },
    {
      accountId: 612,
      accountCode: '6101.02',
      accountName: 'Beban Listrik',
      isHeader: false,
      level: 1,
      openingDebit: 0,
      openingCredit: 0,
      mutationDebit: 2000000,
      mutationCredit: 0,
      closingDebit: 2000000,
      closingCredit: 0,
    },

    // === TEST ACCOUNT (Zero Balance) ===
    {
      accountId: 999,
      accountCode: '9999',
      accountName: 'Akun Nol (Test Filter)',
      isHeader: false,
      level: 1,
      openingDebit: 0,
      openingCredit: 0,
      mutationDebit: 0,
      mutationCredit: 0,
      closingDebit: 0,
      closingCredit: 0,
    },
  ],
  grandTotal: {
    totalOpeningDebit: 150000000,
    totalOpeningCredit: 150000000,
    totalMutationDebit: 80000000,
    totalMutationCredit: 80000000,
    totalClosingDebit: 200000000,
    totalClosingCredit: 200000000,
  },
};
