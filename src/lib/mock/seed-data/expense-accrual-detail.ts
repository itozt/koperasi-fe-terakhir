/**
 * Mock Data: Expense Accrual Detail Report
 *
 * This report shows detailed breakdown of expense accrual transactions,
 * displaying each expense account line item within each transaction.
 */

export interface ExpenseAccrualDetailItem {
  accountCode: string;
  accountName: string;
  memo: string;
  amount: number;
}

export interface ExpenseAccrualDetailTransaction {
  transactionId: number;
  transactionNo: string;
  transDate: string; // ISO format
  dueDate: string; // ISO format
  paidAmount: number;
  status: 'Sedang diproses' | 'Sebagian dibayar' | 'Terbayar';
  items: ExpenseAccrualDetailItem[];
  totalAmount: number;
}

export interface ExpenseAccrualDetailData {
  reportInfo: {
    reportName: string;
    companyName: string;
    period: string;
    currency: string;
  };
  expenseDetails: ExpenseAccrualDetailTransaction[];
}

/**
 * Calculate status based on paid amount vs total amount
 */
export function calculateStatus(
  paidAmount: number,
  totalAmount: number,
): 'Sedang diproses' | 'Sebagian dibayar' | 'Terbayar' {
  if (paidAmount === 0) {
    return 'Sedang diproses';
  } else if (paidAmount > 0 && paidAmount < totalAmount) {
    return 'Sebagian dibayar';
  } else {
    return 'Terbayar';
  }
}

// Mock data seed
export const mockExpenseAccrualDetailData: ExpenseAccrualDetailData = {
  reportInfo: {
    reportName: 'Rincian Pencatatan Beban',
    companyName: 'PT MAJU MUNDUR SEJAHTERA',
    period: '01 Januari 2026 s/d 31 Januari 2026',
    currency: 'IDR',
  },
  expenseDetails: [
    {
      transactionId: 1001,
      transactionNo: 'EXP2016.10.00001',
      transDate: '2016-10-31',
      dueDate: '2016-11-10',
      paidAmount: 52500000,
      status: 'Terbayar',
      items: [
        {
          accountCode: '711.000-03',
          accountName: 'Bunga Pinjaman',
          memo: 'Bunga Bank Bulan Oktober',
          amount: 52500000,
        },
      ],
      totalAmount: 52500000,
    },
    {
      transactionId: 1002,
      transactionNo: 'EXP2016.10.00002',
      transDate: '2016-10-31',
      dueDate: '2016-11-11',
      paidAmount: 86250000,
      status: 'Terbayar',
      items: [
        {
          accountCode: '711.000-03',
          accountName: 'Bunga Pinjaman',
          memo: 'Bunga Bank Bulan Oktober',
          amount: 86250000,
        },
      ],
      totalAmount: 86250000,
    },
    {
      transactionId: 1003,
      transactionNo: 'EXP2016.11.00001',
      transDate: '2016-11-30',
      dueDate: '2016-12-09',
      paidAmount: 86250000,
      status: 'Terbayar',
      items: [
        {
          accountCode: '711.000-03',
          accountName: 'Bunga Pinjaman',
          memo: 'Bunga Bank Bulan November',
          amount: 86250000,
        },
      ],
      totalAmount: 86250000,
    },
    {
      transactionId: 1004,
      transactionNo: 'EXP2016.11.00002',
      transDate: '2016-11-30',
      dueDate: '2016-12-08',
      paidAmount: 52500000,
      status: 'Sebagian dibayar',
      items: [
        {
          accountCode: '711.000-03',
          accountName: 'Bunga Pinjaman',
          memo: 'Bunga Bank Bulan November',
          amount: 525001000,
        },
      ],
      totalAmount: 525001000,
    },
    {
      transactionId: 1005,
      transactionNo: 'EXP2016.12.00005',
      transDate: '2016-12-30',
      dueDate: '2017-01-06',
      paidAmount: 0,
      status: 'Sedang diproses',
      items: [
        {
          accountCode: '610.001-01',
          accountName: 'Beban Listrik Kantor',
          memo: 'Tagihan Listrik PLN Des',
          amount: 86250000,
        },
      ],
      totalAmount: 86250000,
    },
    {
      transactionId: 1006,
      transactionNo: 'EXP2016.12.00006',
      transDate: '2016-12-30',
      dueDate: '2017-01-06',
      paidAmount: 0,
      status: 'Sedang diproses',
      items: [
        {
          accountCode: '610.001-01',
          accountName: 'Beban Listrik Kantor',
          memo: 'Tagihan Listrik PLN Des',
          amount: 1,
        },
      ],
      totalAmount: 1,
    },
    {
      transactionId: 1007,
      transactionNo: 'EXP.2025.11.00005',
      transDate: '2025-11-15',
      dueDate: '2025-11-22',
      paidAmount: 0,
      status: 'Sedang diproses',
      items: [
        {
          accountCode: '610.001-01',
          accountName: 'Beban Listrik Kantor',
          memo: 'Tagihan Listrik PLN Nov',
          amount: 2500000,
        },
        {
          accountCode: '610.001-02',
          accountName: 'Beban Air PAM',
          memo: 'Tagihan Air PAM Nov',
          amount: 450000,
        },
        {
          accountCode: '610.001-05',
          accountName: 'Beban Keamanan & Kebersihan',
          memo: 'Iuran Lingkungan',
          amount: 150000,
        },
      ],
      totalAmount: 3100000,
    },
    {
      transactionId: 1008,
      transactionNo: 'EXP.2025.12.00001',
      transDate: '2025-12-01',
      dueDate: '2025-12-31',
      paidAmount: 5000000,
      status: 'Sebagian dibayar',
      items: [
        {
          accountCode: '620.005-00',
          accountName: 'Beban Sewa Gedung',
          memo: 'Sewa Ruangan Tambahan (DP)',
          amount: 10000000,
        },
      ],
      totalAmount: 10000000,
    },
    {
      transactionId: 1009,
      transactionNo: 'EXP.2025.12.00002',
      transDate: '2025-12-15',
      dueDate: '2026-01-05',
      paidAmount: 8500000,
      status: 'Terbayar',
      items: [
        {
          accountCode: '610.002-01',
          accountName: 'Beban Telekomunikasi',
          memo: 'Biaya Internet & Telepon Desember',
          amount: 3500000,
        },
        {
          accountCode: '610.003-01',
          accountName: 'Beban Alat Tulis Kantor',
          memo: 'Pembelian ATK Bulanan',
          amount: 2000000,
        },
        {
          accountCode: '610.004-01',
          accountName: 'Beban Konsumsi',
          memo: 'Konsumsi Rapat & Meeting',
          amount: 3000000,
        },
      ],
      totalAmount: 8500000,
    },
    {
      transactionId: 1010,
      transactionNo: 'EXP.2025.12.00003',
      transDate: '2025-12-20',
      dueDate: '2026-01-10',
      paidAmount: 15000000,
      status: 'Sebagian dibayar',
      items: [
        {
          accountCode: '630.001-00',
          accountName: 'Beban Gaji Karyawan',
          memo: 'Gaji Desember (Parsial)',
          amount: 25000000,
        },
        {
          accountCode: '630.002-00',
          accountName: 'Beban Tunjangan',
          memo: 'Tunjangan Transport & Makan',
          amount: 5000000,
        },
      ],
      totalAmount: 30000000,
    },
  ],
};

/**
 * Filter function for expense accrual detail data
 */
export function filterExpenseAccrualDetail(
  data: ExpenseAccrualDetailData,
  filters: {
    startDate?: Date;
    endDate?: Date;
    statusFilter?: string[];
    accountFilter?: string[];
  },
): ExpenseAccrualDetailData {
  const { startDate, endDate, statusFilter, accountFilter } = filters;

  let filteredData = data.expenseDetails;

  // Filter by date range
  if (startDate || endDate) {
    filteredData = filteredData.filter(item => {
      const itemDate = new Date(item.transDate);
      const matchStart = !startDate || itemDate >= startDate;
      const matchEnd = !endDate || itemDate <= endDate;
      return matchStart && matchEnd;
    });
  }

  // Filter by status
  if (statusFilter && statusFilter.length > 0) {
    filteredData = filteredData.filter(item =>
      statusFilter.includes(item.status),
    );
  }

  // Filter by account (transaction must contain at least one of the selected accounts)
  if (accountFilter && accountFilter.length > 0) {
    filteredData = filteredData.filter(transaction =>
      transaction.items.some(item => accountFilter.includes(item.accountCode)),
    );
  }

  return {
    ...data,
    expenseDetails: filteredData,
  };
}
