export const GENERAL_LEDGER_DETAIL_COLLECTION_KEY = 'general-ledger-detail';

export interface GLDetailTransaction {
  date: string;
  transactionType: string;
  transactionNo: string;
  description: string;
  debit: number;
  credit: number;
  runningBalance: number;
}

export interface GLDetailAccount {
  accountId: number;
  accountCode: string;
  accountName: string;
  accountType: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
  openingBalanceDate: string;
  openingBalance: number;
  transactions: GLDetailTransaction[];
  totalDebitMutation: number;
  totalCreditMutation: number;
  closingBalance: number;
}

export interface GeneralLedgerDetailReport {
  reportInfo: {
    reportName: string;
    companyName: string;
    period: string;
    currency: string;
  };
  accountDetails: GLDetailAccount[];
}

export const GENERAL_LEDGER_DETAIL_SEED_DATA: GLDetailAccount[] = [
  {
    accountId: 111,
    accountCode: '1101.01',
    accountName: 'Kas Kecil',
    accountType: 'ASSET',
    openingBalanceDate: '31 Des 2025',
    openingBalance: 5000000,
    transactions: [
      {
        date: '2026-01-05',
        transactionType: 'Pencatatan Beban',
        transactionNo: 'EXP.2026.01.001',
        description: 'Pembelian ATK & Materai',
        debit: 0,
        credit: 350000,
        runningBalance: 4650000,
      },
      {
        date: '2026-01-10',
        transactionType: 'Jurnal Umum',
        transactionNo: 'JV.2026.01.005',
        description: 'Pengisian Kas Kecil dari Bank BCA',
        debit: 2000000,
        credit: 0,
        runningBalance: 6650000,
      },
      {
        date: '2026-01-15',
        transactionType: 'Pencatatan Beban',
        transactionNo: 'EXP.2026.01.012',
        description: 'Biaya Konsumsi Rapat',
        debit: 0,
        credit: 500000,
        runningBalance: 6150000,
      },
    ],
    totalDebitMutation: 2000000,
    totalCreditMutation: 850000,
    closingBalance: 6150000,
  },
  {
    accountId: 112,
    accountCode: '1101.02',
    accountName: 'Bank BCA',
    accountType: 'ASSET',
    openingBalanceDate: '31 Des 2025',
    openingBalance: 95000000,
    transactions: [
      {
        date: '2026-01-03',
        transactionType: 'Penerimaan Penjualan',
        transactionNo: 'SR.2026.01.001',
        description: 'Penerimaan dari PT Maju Jaya',
        debit: 25000000,
        credit: 0,
        runningBalance: 120000000,
      },
      {
        date: '2026-01-08',
        transactionType: 'Pembayaran Pembelian',
        transactionNo: 'PP.2026.01.003',
        description: 'Pembayaran ke PT Sumber Makmur',
        debit: 0,
        credit: 15000000,
        runningBalance: 105000000,
      },
      {
        date: '2026-01-10',
        transactionType: 'Transfer Bank',
        transactionNo: 'TB.2026.01.002',
        description: 'Transfer untuk Kas Kecil',
        debit: 0,
        credit: 2000000,
        runningBalance: 103000000,
      },
      {
        date: '2026-01-22',
        transactionType: 'Pencatatan Beban',
        transactionNo: 'EXP.2026.01.015',
        description: 'Biaya Admin Bank Januari',
        debit: 0,
        credit: 150000,
        runningBalance: 102850000,
      },
    ],
    totalDebitMutation: 25000000,
    totalCreditMutation: 17150000,
    closingBalance: 102850000,
  },
  {
    accountId: 211,
    accountCode: '2101.01',
    accountName: 'Hutang Usaha IDR',
    accountType: 'LIABILITY',
    openingBalanceDate: '31 Des 2025',
    openingBalance: 25000000,
    transactions: [
      {
        date: '2026-01-02',
        transactionType: 'Faktur Pembelian',
        transactionNo: 'PI.2026.01.001',
        description: 'Pembelian Barang Dagang PT Sumber Makmur',
        debit: 0,
        credit: 15000000,
        runningBalance: 40000000,
      },
      {
        date: '2026-01-20',
        transactionType: 'Pembayaran Pembelian',
        transactionNo: 'PP.2026.01.005',
        description: 'Pelunasan Faktur Lama',
        debit: 10000000,
        credit: 0,
        runningBalance: 30000000,
      },
    ],
    totalDebitMutation: 10000000,
    totalCreditMutation: 15000000,
    closingBalance: 30000000,
  },
  {
    accountId: 410,
    accountCode: '4101.01',
    accountName: 'Penjualan Barang Dagang',
    accountType: 'REVENUE',
    openingBalanceDate: '31 Des 2025',
    openingBalance: 0,
    transactions: [
      {
        date: '2026-01-02',
        transactionType: 'Faktur Penjualan',
        transactionNo: 'SI.2026.01.001',
        description: 'Penjualan ke PT Maju Jaya',
        debit: 0,
        credit: 25000000,
        runningBalance: 25000000,
      },
      {
        date: '2026-01-15',
        transactionType: 'Faktur Penjualan',
        transactionNo: 'SI.2026.01.008',
        description: 'Penjualan ke CV Berkah',
        debit: 0,
        credit: 18000000,
        runningBalance: 43000000,
      },
    ],
    totalDebitMutation: 0,
    totalCreditMutation: 43000000,
    closingBalance: 43000000,
  },
  {
    accountId: 610,
    accountCode: '6101.01',
    accountName: 'Beban Gaji',
    accountType: 'EXPENSE',
    openingBalanceDate: '31 Des 2025',
    openingBalance: 0,
    transactions: [
      {
        date: '2026-01-25',
        transactionType: 'Pembayaran Gaji',
        transactionNo: 'PAY.2026.01.001',
        description: 'Pembayaran Gaji Karyawan Januari 2026',
        debit: 8000000,
        credit: 0,
        runningBalance: 8000000,
      },
    ],
    totalDebitMutation: 8000000,
    totalCreditMutation: 0,
    closingBalance: 8000000,
  },
];
