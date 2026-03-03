export const GENERAL_LEDGER_SUMMARY_COLLECTION_KEY = 'general-ledger-summary';

export interface GeneralLedgerSummaryAccount {
  accountId: number;
  accountCode: string;
  accountName: string;
  isHeader: boolean;
  level: number;
  openingBalance: number;
  debitMutation: number;
  creditMutation: number;
  closingBalance: number;
}

export interface GeneralLedgerSummaryReport {
  reportInfo: {
    reportName: string;
    companyName: string;
    period: string;
    currency: string;
  };
  summaryData: GeneralLedgerSummaryAccount[];
  grandTotal: {
    openingBalance: number;
    debitMutation: number;
    creditMutation: number;
    closingBalance: number;
  };
}

export const GENERAL_LEDGER_SUMMARY_SEED_DATA: GeneralLedgerSummaryAccount[] = [
  {
    accountId: 100,
    accountCode: '1000',
    accountName: 'ASET (HEADER)',
    isHeader: true,
    level: 0,
    openingBalance: 150000000,
    debitMutation: 55000000,
    creditMutation: 20000000,
    closingBalance: 185000000,
  },
  {
    accountId: 110,
    accountCode: '1100',
    accountName: 'Kas & Bank (HEADER)',
    isHeader: true,
    level: 1,
    openingBalance: 100000000,
    debitMutation: 50000000,
    creditMutation: 20000000,
    closingBalance: 130000000,
  },
  {
    accountId: 111,
    accountCode: '1101.01',
    accountName: 'Kas Kecil',
    isHeader: false,
    level: 2,
    openingBalance: 5000000,
    debitMutation: 10000000,
    creditMutation: 8000000,
    closingBalance: 7000000,
  },
  {
    accountId: 112,
    accountCode: '1101.02',
    accountName: 'Bank BCA',
    isHeader: false,
    level: 2,
    openingBalance: 95000000,
    debitMutation: 40000000,
    creditMutation: 12000000,
    closingBalance: 123000000,
  },
  {
    accountId: 120,
    accountCode: '1200',
    accountName: 'Piutang Usaha (HEADER)',
    isHeader: true,
    level: 1,
    openingBalance: 50000000,
    debitMutation: 5000000,
    creditMutation: 0,
    closingBalance: 55000000,
  },
  {
    accountId: 121,
    accountCode: '1201.01',
    accountName: 'Piutang Dagang IDR',
    isHeader: false,
    level: 2,
    openingBalance: 50000000,
    debitMutation: 5000000,
    creditMutation: 0,
    closingBalance: 55000000,
  },
  {
    accountId: 130,
    accountCode: '1300',
    accountName: 'Aset Tetap (HEADER)',
    isHeader: true,
    level: 1,
    openingBalance: 0,
    debitMutation: 0,
    creditMutation: 0,
    closingBalance: 0,
  },
  {
    accountId: 131,
    accountCode: '1301.01',
    accountName: 'Kendaraan',
    isHeader: false,
    level: 2,
    openingBalance: 0,
    debitMutation: 0,
    creditMutation: 0,
    closingBalance: 0,
  },
  {
    accountId: 200,
    accountCode: '2000',
    accountName: 'KEWAJIBAN (HEADER)',
    isHeader: true,
    level: 0,
    openingBalance: 40000000,
    debitMutation: 15000000,
    creditMutation: 5000000,
    closingBalance: 30000000,
  },
  {
    accountId: 210,
    accountCode: '2100',
    accountName: 'Hutang Lancar (HEADER)',
    isHeader: true,
    level: 1,
    openingBalance: 40000000,
    debitMutation: 15000000,
    creditMutation: 5000000,
    closingBalance: 30000000,
  },
  {
    accountId: 211,
    accountCode: '2101.01',
    accountName: 'Hutang Usaha IDR',
    isHeader: false,
    level: 2,
    openingBalance: 35000000,
    debitMutation: 15000000,
    creditMutation: 0,
    closingBalance: 20000000,
  },
  {
    accountId: 212,
    accountCode: '2102.01',
    accountName: 'Hutang PPN',
    isHeader: false,
    level: 2,
    openingBalance: 5000000,
    debitMutation: 0,
    creditMutation: 5000000,
    closingBalance: 10000000,
  },
  {
    accountId: 300,
    accountCode: '3000',
    accountName: 'EKUITAS (HEADER)',
    isHeader: true,
    level: 0,
    openingBalance: 110000000,
    debitMutation: 0,
    creditMutation: 0,
    closingBalance: 110000000,
  },
  {
    accountId: 310,
    accountCode: '3101.01',
    accountName: 'Modal Disetor',
    isHeader: false,
    level: 1,
    openingBalance: 100000000,
    debitMutation: 0,
    creditMutation: 0,
    closingBalance: 100000000,
  },
  {
    accountId: 320,
    accountCode: '3201.01',
    accountName: 'Laba Ditahan',
    isHeader: false,
    level: 1,
    openingBalance: 10000000,
    debitMutation: 0,
    creditMutation: 0,
    closingBalance: 10000000,
  },
  {
    accountId: 400,
    accountCode: '4000',
    accountName: 'PENDAPATAN (HEADER)',
    isHeader: true,
    level: 0,
    openingBalance: 0,
    debitMutation: 0,
    creditMutation: 55000000,
    closingBalance: 55000000,
  },
  {
    accountId: 410,
    accountCode: '4101.01',
    accountName: 'Penjualan Barang Dagang',
    isHeader: false,
    level: 1,
    openingBalance: 0,
    debitMutation: 0,
    creditMutation: 55000000,
    closingBalance: 55000000,
  },
  {
    accountId: 600,
    accountCode: '6000',
    accountName: 'BEBAN (HEADER)',
    isHeader: true,
    level: 0,
    openingBalance: 0,
    debitMutation: 10000000,
    creditMutation: 0,
    closingBalance: 10000000,
  },
  {
    accountId: 610,
    accountCode: '6101.01',
    accountName: 'Beban Gaji',
    isHeader: false,
    level: 1,
    openingBalance: 0,
    debitMutation: 8000000,
    creditMutation: 0,
    closingBalance: 8000000,
  },
  {
    accountId: 620,
    accountCode: '6101.02',
    accountName: 'Beban Listrik & Air',
    isHeader: false,
    level: 1,
    openingBalance: 0,
    debitMutation: 2000000,
    creditMutation: 0,
    closingBalance: 2000000,
  },
];

export const GENERAL_LEDGER_SUMMARY_GRAND_TOTAL = {
  openingBalance: 0,
  debitMutation: 80000000,
  creditMutation: 80000000,
  closingBalance: 0,
};
