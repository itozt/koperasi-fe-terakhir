/**
 * Mock Data: Expense Accrual Summary Report
 *
 * This report shows expense accrual transactions with their payment status.
 * Tracks outstanding, partially paid, and fully paid expense accruals.
 */

export interface ExpenseAccrualTransaction {
  id: number;
  transactionNo: string;
  transDate: string; // ISO format
  dueDate: string; // ISO format
  totalAmount: number;
  paidAmount: number;
  status: 'Sedang diproses' | 'Sebagian dibayar' | 'Terbayar';
}

export interface ExpenseAccrualSummaryData {
  reportInfo: {
    reportName: string;
    companyName: string;
    period: string;
    currency: string;
  };
  summaryData: ExpenseAccrualTransaction[];
  grandTotal: {
    totalAmount: number;
    totalPaid: number;
  };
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
export const mockExpenseAccrualSummaryData: ExpenseAccrualSummaryData = {
  reportInfo: {
    reportName: 'Ringkasan Pencatatan Beban',
    companyName: 'PT MAJU MUNDUR SEJAHTERA',
    period: '01 Jan 2012 s/d 19 Jan 2026',
    currency: 'IDR',
  },
  summaryData: [
    {
      id: 1001,
      transactionNo: 'EXP.2025.12.00005',
      transDate: '2025-12-30',
      dueDate: '2026-01-06',
      totalAmount: 86250000,
      paidAmount: 0,
      status: 'Sedang diproses',
    },
    {
      id: 1002,
      transactionNo: 'EXP.2025.10.00001',
      transDate: '2025-10-31',
      dueDate: '2025-11-10',
      totalAmount: 52500000,
      paidAmount: 52500000,
      status: 'Terbayar',
    },
    {
      id: 1003,
      transactionNo: 'EXP.2025.10.00002',
      transDate: '2025-10-31',
      dueDate: '2025-11-11',
      totalAmount: 86250000,
      paidAmount: 86250000,
      status: 'Terbayar',
    },
    {
      id: 1004,
      transactionNo: 'EXP.2025.11.00001',
      transDate: '2025-11-30',
      dueDate: '2025-12-09',
      totalAmount: 86250000,
      paidAmount: 86250000,
      status: 'Terbayar',
    },
    {
      id: 1005,
      transactionNo: 'EXP.2025.11.00002',
      transDate: '2025-11-30',
      dueDate: '2025-12-08',
      totalAmount: 525001000,
      paidAmount: 52500000,
      status: 'Sebagian dibayar',
    },
    {
      id: 1006,
      transactionNo: 'EXP.2025.12.00006',
      transDate: '2025-12-30',
      dueDate: '2026-01-06',
      totalAmount: 1,
      paidAmount: 0,
      status: 'Sedang diproses',
    },
  ],
  grandTotal: {
    totalAmount: 836251001,
    totalPaid: 277500000,
  },
};

/**
 * Filter function for expense accrual summary data
 */
export function filterExpenseAccrualSummary(
  data: ExpenseAccrualSummaryData,
  filters: {
    startDate?: Date;
    endDate?: Date;
    statusFilter?: string[];
    transactionNo?: string;
  },
): ExpenseAccrualSummaryData {
  const { startDate, endDate, statusFilter, transactionNo } = filters;

  let filteredData = data.summaryData;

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

  // Filter by transaction number
  if (transactionNo && transactionNo.trim() !== '') {
    filteredData = filteredData.filter(item =>
      item.transactionNo.toLowerCase().includes(transactionNo.toLowerCase()),
    );
  }

  // Recalculate grand total
  const grandTotal = filteredData.reduce(
    (acc, item) => ({
      totalAmount: acc.totalAmount + item.totalAmount,
      totalPaid: acc.totalPaid + item.paidAmount,
    }),
    { totalAmount: 0, totalPaid: 0 },
  );

  return {
    ...data,
    summaryData: filteredData,
    grandTotal,
  };
}
