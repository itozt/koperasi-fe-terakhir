export const JOURNAL_TRANSACTION_COLLECTION_KEY = 'journal-transactions';

export interface JournalDetail {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
}

export interface JournalTransaction {
  id: number | string;
  date: string;
  transactionType: string;
  transactionNo: string;
  description: string;
  details?: JournalDetail[];
  totalDebit?: number;
  totalCredit?: number;
  // Extended fields for General Journal Listing
  journalNo?: string;
  referenceNo?: string;
  amount?: number;
  status?: string;
  journalId?: string | number;
}

export const JOURNAL_TRANSACTION_SEED_DATA: JournalTransaction[] = [
  {
    id: 101,
    date: '2026-01-02',
    transactionType: 'Faktur Penjualan',
    transactionNo: 'SI.2026.01.0001',
    description: 'Penjualan Barang Dagang ke PT. Maju Mundur',
    details: [
      {
        accountCode: '1102.01',
        accountName: 'Piutang Usaha IDR',
        debit: 16650000,
        credit: 0,
      },
      {
        accountCode: '4101.01',
        accountName: 'Penjualan Barang Dagang',
        debit: 0,
        credit: 15000000,
      },
      {
        accountCode: '2104.01',
        accountName: 'PPN Keluaran',
        debit: 0,
        credit: 1650000,
      },
    ],
    totalDebit: 16650000,
    totalCredit: 16650000,
  },
  {
    id: 102,
    date: '2026-01-02',
    transactionType: 'Pengiriman Pesanan',
    transactionNo: 'DO.2026.01.0001',
    description: 'Pengiriman Barang Stok (HPP)',
    details: [
      {
        accountCode: '5101.01',
        accountName: 'HPP Barang Dagang',
        debit: 12000000,
        credit: 0,
      },
      {
        accountCode: '1104.01',
        accountName: 'Persediaan Barang Dagang',
        debit: 0,
        credit: 12000000,
      },
    ],
    totalDebit: 12000000,
    totalCredit: 12000000,
  },
  {
    id: 103,
    date: '2026-01-05',
    transactionType: 'Pencatatan Beban',
    transactionNo: 'EXP.2026.01.0001',
    description: 'Tagihan Listrik & Air Januari 2026',
    details: [
      {
        accountCode: '6101.05',
        accountName: 'Beban Listrik',
        debit: 2500000,
        credit: 0,
      },
      {
        accountCode: '6101.06',
        accountName: 'Beban Air PAM',
        debit: 750000,
        credit: 0,
      },
      {
        accountCode: '2102.01',
        accountName: 'Beban Yang Masih Harus Dibayar',
        debit: 0,
        credit: 3250000,
      },
    ],
    totalDebit: 3250000,
    totalCredit: 3250000,
  },
  {
    id: 104,
    date: '2026-01-10',
    transactionType: 'Jurnal Umum',
    transactionNo: 'JV.2026.01.0001',
    description: 'Penyetoran Modal Tambahan Pemilik',
    details: [
      {
        accountCode: '1101.02',
        accountName: 'Bank BCA IDR',
        debit: 500000000,
        credit: 0,
      },
      {
        accountCode: '3101.01',
        accountName: 'Modal Disetor',
        debit: 0,
        credit: 500000000,
      },
    ],
    totalDebit: 500000000,
    totalCredit: 500000000,
  },
  {
    id: 105,
    date: '2026-01-15',
    transactionType: 'Pembayaran Pembelian',
    transactionNo: 'PP.2026.01.0001',
    description: 'Pelunasan Hutang ke PT. Sumber Makmur',
    details: [
      {
        accountCode: '2101.01',
        accountName: 'Hutang Usaha IDR',
        debit: 25000000,
        credit: 0,
      },
      {
        accountCode: '1101.02',
        accountName: 'Bank BCA IDR',
        debit: 0,
        credit: 25000000,
      },
    ],
    totalDebit: 25000000,
    totalCredit: 25000000,
  },
  {
    id: 106,
    date: '2026-01-20',
    transactionType: 'Aset Tetap',
    transactionNo: 'FA.2026.01.0001',
    description: 'Pembelian Laptop Operasional (Aset Baru)',
    details: [
      {
        accountCode: '1202.01',
        accountName: 'Peralatan Kantor - Harga Perolehan',
        debit: 15000000,
        credit: 0,
      },
      {
        accountCode: '1101.01',
        accountName: 'Kas Kecil',
        debit: 0,
        credit: 15000000,
      },
    ],
    totalDebit: 15000000,
    totalCredit: 15000000,
  },
  {
    id: 6,
    date: '2026-01-15',
    transactionNo: 'JV-2026-001',
    transactionType: 'Jurnal Umum',
    description: 'Penyesuaian Stok Opname',
    totalDebit: 1500000,
    totalCredit: 1500000,
    details: [
      {
        accountCode: '510001',
        accountName: 'Beban Persediaan',
        debit: 1500000,
        credit: 0,
      },
      {
        accountCode: '140001',
        accountName: 'Persediaan Barang Dagang',
        debit: 0,
        credit: 1500000,
      },
    ],
  },
  {
    id: 7,
    date: '2025-12-25',
    transactionNo: 'SI-2025-999',
    transactionType: 'Faktur Penjualan',
    description: 'Penjualan Akhir Tahun',
    totalDebit: 5000000,
    totalCredit: 5000000,
    details: [
      {
        accountCode: '110001',
        accountName: 'Kas Besar',
        debit: 5000000,
        credit: 0,
      },
      {
        accountCode: '410001',
        accountName: 'Penjualan',
        debit: 0,
        credit: 5000000,
      },
    ],
  },
  {
    id: 107,
    date: '2026-01-25',
    transactionType: 'Penerimaan Penjualan',
    transactionNo: 'CR.2026.01.0001',
    description: 'Penerimaan Pelunasan Faktur SI.2026.01.0001',
    details: [
      {
        accountCode: '1101.02',
        accountName: 'Bank BCA IDR',
        debit: 16650000,
        credit: 0,
      },
      {
        accountCode: '1102.01',
        accountName: 'Piutang Usaha IDR',
        debit: 0,
        credit: 16650000,
      },
    ],
    totalDebit: 16650000,
    totalCredit: 16650000,
  },
  {
    id: 108,
    date: '2026-01-31',
    transactionType: 'Proses Akhir Bulan',
    transactionNo: 'PE.2026.01.0001',
    description: 'Penyusutan Aset Tetap Periode Januari 2026',
    details: [
      {
        accountCode: '6102.01',
        accountName: 'Beban Peny. Bangunan',
        debit: 5000000,
        credit: 0,
      },
      {
        accountCode: '1201.02',
        accountName: 'Akum. Peny. Bangunan',
        debit: 0,
        credit: 5000000,
      },
      {
        accountCode: '6102.02',
        accountName: 'Beban Peny. Peralatan Kantor',
        debit: 1250000,
        credit: 0,
      },
      {
        accountCode: '1202.02',
        accountName: 'Akum. Peny. Peralatan Kantor',
        debit: 0,
        credit: 1250000,
      },
    ],
    totalDebit: 6250000,
    totalCredit: 6250000,
  },
  {
    id: 109,
    date: '2026-01-31',
    transactionType: 'Proses Akhir Bulan',
    transactionNo: 'PE.2026.01.0002',
    description: 'Revaluasi Selisih Kurs (Unrealized) Bank USD',
    details: [
      {
        accountCode: '1101.03',
        accountName: 'Bank Mandiri USD',
        debit: 1500000,
        credit: 0,
      },
      {
        accountCode: '8101.01',
        accountName: 'Laba/Rugi Selisih Kurs (Unrealized)',
        debit: 0,
        credit: 1500000,
      },
    ],
    totalDebit: 1500000,
    totalCredit: 1500000,
  },
];
