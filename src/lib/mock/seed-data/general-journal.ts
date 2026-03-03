/**
 * Mock Data Seed: General Journal Report (Jurnal Umum)
 * Shows chronological list of journal entries with transaction details
 */

export interface GeneralJournalEntry {
  journalId: number;
  journalNo: string; // e.g., "JV.2016.09.00001"
  transactionNo: string; // e.g., "JV.2016.09.00001"
  date: string; // Format: "dd MMM yyyy"
  transactionType: string; // e.g., "Jurnal Umum", "Retur Penjualan", etc.
  value: number;
  description: string;
}

export interface GeneralJournalReport {
  reportInfo: {
    reportName: string;
    companyName: string;
    period: string;
    branch: string;
  };
  journalEntries: GeneralJournalEntry[];
}

// Mock data matching the image specification
export const GENERAL_JOURNAL_MOCK: GeneralJournalReport = {
  reportInfo: {
    reportName: 'Jurnal Umum',
    companyName: 'PT MAJU MUNDUR SEJAHTERA',
    period: '01 Jan 2012 s/d 19 Jan 2026',
    branch: '[Semua Cabang]',
  },
  journalEntries: [
    {
      journalId: 1,
      journalNo: 'JV.2017.01.00055',
      transactionNo: 'SRT.2017.01.00004',
      date: '30 Jan 2017',
      transactionType: 'Retur Penjualan',
      value: 39510396.05,
      description: 'Retur Penjualan Dari PT CIRCLE PHONE',
    },
    {
      journalId: 2,
      journalNo: 'JV.2017.01.00056',
      transactionNo: 'SRT.2017.01.00005',
      date: '31 Jan 2017',
      transactionType: 'Retur Penjualan',
      value: 114602790.13,
      description: 'Retur Penjualan Dari PT Galaxy Phone',
    },
    {
      journalId: 3,
      journalNo: 'JV.2017.02.00026',
      transactionNo: 'DO.2017.02.00002',
      date: '15 Okt 2016',
      transactionType: 'Pengiriman Pesanan',
      value: 1187500,
      description: 'Pengiriman Pesanan Ke PT Galaxy Phone',
    },
    {
      journalId: 4,
      journalNo: 'JV.2016.10.00058',
      transactionNo: 'DO.2016.10.00001',
      date: '15 Okt 2016',
      transactionType: 'Pengiriman Pesanan',
      value: 380000,
      description: 'Pengiriman Pesanan Ke PT Sinar Bumi',
    },
    {
      journalId: 5,
      journalNo: 'JV.2016.11.00054',
      transactionNo: 'DO.2016.11.00001',
      date: '14 Nov 2016',
      transactionType: 'Pengiriman Pesanan',
      value: 2850000,
      description: 'Pengiriman Pesanan Ke Nasional Phone Jaya',
    },
    {
      journalId: 6,
      journalNo: 'JV.2016.11.00055',
      transactionNo: 'DO.2016.11.00002',
      date: '20 Nov 2016',
      transactionType: 'Pengiriman Pesanan',
      value: 228000,
      description: 'Pengiriman Pesanan Ke PT Kapuk Kartika',
    },
    {
      journalId: 7,
      journalNo: 'JV.2017.01.00057',
      transactionNo: 'DO.2017.01.00001',
      date: '17 Jan 2017',
      transactionType: 'Pengiriman Pesanan',
      value: 4037500,
      description: 'Pengiriman Pesanan Ke Pelanggan Umum - Surabaya',
    },
    {
      journalId: 8,
      journalNo: 'JV.2017.01.00058',
      transactionNo: 'DO.2017.01.00002',
      date: '10 Jan 2017',
      transactionType: 'Pengiriman Pesanan',
      value: 1900000,
      description: 'Pengiriman Pesanan Ke Pelanggan Umum - Surabaya',
    },
    {
      journalId: 9,
      journalNo: 'JV.2017.01.00059',
      transactionNo: 'SI.2017.01.00010',
      date: '29 Jan 2017',
      transactionType: 'Faktur Penjualan',
      value: 119925000,
      description: 'Faktur Penjualan Ke Pelanggan Umum - Jakarta',
    },
    {
      journalId: 10,
      journalNo: 'JV.2017.02.00018',
      transactionNo: '111.101-02.2017.02.00002',
      date: '10 Feb 2017',
      transactionType: 'Pembayaran',
      value: 1897540,
      description: 'Pembayaran atas hutang Pajak PPh Ps 21',
    },
    {
      journalId: 11,
      journalNo: 'JV.2016.12.00015',
      transactionNo: '111.101-01.2016.12.00002',
      date: '16 Des 2016',
      transactionType: 'Pembayaran',
      value: 550000,
      description: 'Pembelian Alat Tulis Kantor',
    },
    {
      journalId: 12,
      journalNo: 'JV.2016.10.00006',
      transactionNo: '111.202-03.2016.10.00001',
      date: '12 Okt 2016',
      transactionType: 'Pembayaran Pembelian',
      value: 33611020.04,
      description: 'Pembayaran No. Faktur PI.2016.10.00002',
    },
    {
      journalId: 13,
      journalNo: 'JV.2016.12.00038',
      transactionNo: 'IT.2016.12.00004.1',
      date: '15 Des 2016',
      transactionType: 'Pemindahan Barang',
      value: 26315000,
      description:
        'Penerimaan barang gudang GD JAKARTA dari gudang GD. SURABAYA',
    },
    {
      journalId: 14,
      journalNo: 'JV.2016.12.00036',
      transactionNo: 'IT.2016.12.00002',
      date: '13 Des 2016',
      transactionType: 'Pemindahan Barang',
      value: 5643000,
      description:
        'Penerimaan barang gudang GD SURABAYA dari gudang GD. JAKARTA',
    },
    {
      journalId: 15,
      journalNo: 'JV.2016.10.00050',
      transactionNo: 'PRT.2016.10.00002.1',
      date: '29 Okt 2016',
      transactionType: 'Retur Pembelian',
      value: 189797320,
      description: 'Retur Pembelian Ke Applus',
    },
    {
      journalId: 16,
      journalNo: 'JV.2016.09.00001',
      transactionNo: 'JV.2016.09.00001',
      date: '30 Sep 2016',
      transactionType: 'Jurnal Umum',
      value: 20730000,
      description: 'Saldo Awal akun Kas Kecil Kantor Jakarta',
    },
    {
      journalId: 17,
      journalNo: 'JV.2016.09.00002',
      transactionNo: 'JV.2016.09.00002',
      date: '30 Sep 2016',
      transactionType: 'Jurnal Umum',
      value: 85640000,
      description: 'Saldo Awal akun Kas Besar Kantor Jakarta',
    },
    {
      journalId: 18,
      journalNo: 'JV.2016.09.00003',
      transactionNo: 'JV.2016.09.00003',
      date: '30 Sep 2016',
      transactionType: 'Jurnal Umum',
      value: 12204763320,
      description: 'Saldo Awal akun Bank BCA IDR Jakarta (069-773-3993)',
    },
  ],
};
