/**
 * Mock Data Seed: Account Journal Detail Report
 * Rincian Jurnal Akun - Shows chronological transactions with normalized values
 * Different from GL Detail: No running balance, shows normalized positive/negative values
 */

export interface AccountJournalTransaction {
  transactionId: number;
  transactionNo: string;
  transactionType: string;
  date: string; // Format: "dd MMM yyyy"
  debit: number;
  credit: number;
  normalizedValue: number; // Calculated based on account normal balance
}

export interface AccountJournalDetailAccount {
  accountId: number;
  accountCode: string;
  accountName: string;
  accountType: string; // e.g., "Kas & Bank", "Pendapatan", "Beban"
  normalBalance: 'DEBIT' | 'CREDIT';
  transactions: AccountJournalTransaction[];
  totalNormalizedValue: number;
}

export interface AccountJournalDetailReport {
  reportInfo: {
    reportName: string;
    companyName: string;
    period: string;
    currency: string;
  };
  accountJournalDetails: AccountJournalDetailAccount[];
}

// Mock data matching the specification
export const ACCOUNT_JOURNAL_DETAIL_MOCK: AccountJournalDetailReport = {
  reportInfo: {
    reportName: 'Rincian Jurnal Akun',
    companyName: 'PT MAJU MUNDUR SEJAHTERA',
    period: '01 Jan 2014 s/d 01 Jun 2026',
    currency: 'IDR',
  },
  accountJournalDetails: [
    {
      accountId: 110101,
      accountCode: '1101.01',
      accountName: 'Kas Kecil (IDR)',
      accountType: 'Kas & Bank',
      normalBalance: 'DEBIT',
      transactions: [
        {
          transactionId: 502,
          transactionNo: 'JV.2016.09.00001',
          transactionType: 'Jurnal Umum',
          date: '30 Sep 2016',
          debit: 20730000,
          credit: 0,
          normalizedValue: 20730000, // Debit increases asset
        },
        {
          transactionId: 506,
          transactionNo: '1101.01.2016.10.00001',
          transactionType: 'Pembayaran',
          date: '30 Okt 2016',
          debit: 0,
          credit: 5328000,
          normalizedValue: -5328000, // Credit decreases asset
        },
        {
          transactionId: 501,
          transactionNo: 'BT.2016.12.00002',
          transactionType: 'Transfer Bank',
          date: '16 Des 2016',
          debit: 12700000,
          credit: 0,
          normalizedValue: 12700000, // Debit increases asset
        },
        {
          transactionId: 505,
          transactionNo: '1101.01.2016.12.00001',
          transactionType: 'Pembayaran',
          date: '16 Des 2016',
          debit: 0,
          credit: 3350000,
          normalizedValue: -3350000, // Credit decreases asset
        },
        {
          transactionId: 504,
          transactionNo: '1101.01.2016.12.00002',
          transactionType: 'Pembayaran',
          date: '16 Des 2016',
          debit: 0,
          credit: 550000,
          normalizedValue: -550000, // Credit decreases asset
        },
        {
          transactionId: 503,
          transactionNo: '1101.01.2016.12.00003',
          transactionType: 'Pembayaran',
          date: '21 Des 2016',
          debit: 0,
          credit: 20000000,
          normalizedValue: -20000000, // Credit decreases asset
        },
      ],
      totalNormalizedValue: 4202000, // Net movement: 33,430,000 - 29,228,000
    },
    {
      accountId: 110102,
      accountCode: '1101.02',
      accountName: 'Bank BCA IDR',
      accountType: 'Kas & Bank',
      normalBalance: 'DEBIT',
      transactions: [
        {
          transactionId: 701,
          transactionNo: 'JV.2016.09.00002',
          transactionType: 'Jurnal Umum',
          date: '30 Sep 2016',
          debit: 12204763320,
          credit: 0,
          normalizedValue: 12204763320,
        },
        {
          transactionId: 702,
          transactionNo: 'PB.2016.10.00001',
          transactionType: 'Pembayaran',
          date: '26 Okt 2016',
          debit: 0,
          credit: 51034200,
          normalizedValue: -51034200,
        },
        {
          transactionId: 703,
          transactionNo: 'BT.2016.11.00001',
          transactionType: 'Transfer Bank',
          date: '16 Nov 2016',
          debit: 0,
          credit: 12700000,
          normalizedValue: -12700000,
        },
      ],
      totalNormalizedValue: 12141029120,
    },
    {
      accountId: 210101,
      accountCode: '2101.01',
      accountName: 'Utang Usaha IDR',
      accountType: 'Kewajiban Lancar',
      normalBalance: 'CREDIT',
      transactions: [
        {
          transactionId: 801,
          transactionNo: 'PI.2016.10.00001',
          transactionType: 'Pembelian',
          date: '28 Okt 2016',
          debit: 0,
          credit: 500000,
          normalizedValue: 500000, // Credit increases liability
        },
        {
          transactionId: 802,
          transactionNo: 'PB.2016.11.00001',
          transactionType: 'Pembayaran',
          date: '25 Nov 2016',
          debit: 4984096,
          credit: 0,
          normalizedValue: -4984096, // Debit decreases liability
        },
      ],
      totalNormalizedValue: -4484096, // Net decrease in liability
    },
    {
      accountId: 410001,
      accountCode: '4100.01',
      accountName: 'Penjualan Barang',
      accountType: 'Pendapatan',
      normalBalance: 'CREDIT',
      transactions: [
        {
          transactionId: 601,
          transactionNo: 'SI.2026.01.0005',
          transactionType: 'Faktur Penjualan',
          date: '15 Jan 2026',
          debit: 0,
          credit: 15000000,
          normalizedValue: 15000000, // Credit increases revenue
        },
        {
          transactionId: 602,
          transactionNo: 'SR.2026.01.0001',
          transactionType: 'Retur Penjualan',
          date: '18 Jan 2026',
          debit: 2000000,
          credit: 0,
          normalizedValue: -2000000, // Debit decreases revenue
        },
        {
          transactionId: 603,
          transactionNo: 'SI.2026.01.0012',
          transactionType: 'Faktur Penjualan',
          date: '19 Jan 2026',
          debit: 0,
          credit: 8500000,
          normalizedValue: 8500000,
        },
      ],
      totalNormalizedValue: 21500000, // Net revenue
    },
    {
      accountId: 610001,
      accountCode: '6100.01',
      accountName: 'Gaji Pokok',
      accountType: 'Beban',
      normalBalance: 'DEBIT',
      transactions: [
        {
          transactionId: 901,
          transactionNo: 'JV.2026.01.00005',
          transactionType: 'Jurnal Umum',
          date: '31 Jan 2026',
          debit: 25000000,
          credit: 0,
          normalizedValue: 25000000, // Debit increases expense
        },
        {
          transactionId: 902,
          transactionNo: 'JV.2026.01.00008',
          transactionType: 'Jurnal Koreksi',
          date: '31 Jan 2026',
          debit: 0,
          credit: 1000000,
          normalizedValue: -1000000, // Credit decreases expense (correction)
        },
      ],
      totalNormalizedValue: 24000000,
    },
  ],
};
