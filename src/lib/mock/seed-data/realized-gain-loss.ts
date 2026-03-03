/**
 * Mock Data: Realized Gain/Loss Report
 *
 * This report shows differences between invoice value and actual payment value
 * when settling receivables/payables. Even in single currency (IDR),
 * differences can occur due to:
 * - Payment discounts
 * - Write-offs
 * - Rounding differences
 * - Bank charges included in payment
 */

export interface RealizedGainLossTransaction {
  paymentId: number;
  paymentNo: string;
  paymentDate: string; // ISO format
  description: string;
  invoiceNo: string;
  transactionType: 'Purchase Payment' | 'Sales Receipt' | 'General Payment';
  amountInvoiceRate: number; // Amount at invoice booking rate
  amountCurrentRate: number; // Amount at actual payment rate
  gainLossAmount: number; // Difference (Gain if positive, Loss if negative)
}

export interface RealizedGainLossCurrency {
  currencyName: string;
  currencyCode: string;
  transactions: RealizedGainLossTransaction[];
  subTotalGainLoss: number;
  subTotalInvoiceRate: number;
  subTotalCurrentRate: number;
}

export interface RealizedGainLossData {
  reportInfo: {
    reportName: string;
    companyName: string;
    period: string;
    currency: string;
  };
  groupedData: RealizedGainLossCurrency[];
  grandTotalGainLoss: number;
}

// Mock data seed
export const mockRealizedGainLossData: RealizedGainLossData = {
  reportInfo: {
    reportName: 'Laba/Rugi Terealisasi',
    companyName: 'PT MAJU MUNDUR SEJAHTERA',
    period: '01 Januari 2026 s/d 31 Januari 2026',
    currency: 'IDR',
  },
  groupedData: [
    {
      currencyName: 'Indonesia Rupiah',
      currencyCode: 'IDR',
      transactions: [
        {
          paymentId: 501,
          paymentNo: 'PP.2026.01.00001',
          paymentDate: '2026-01-12',
          description: 'Pembayaran Pembelian',
          invoiceNo: 'PI.2025.12.001',
          transactionType: 'Purchase Payment',
          amountInvoiceRate: 33611020.04,
          amountCurrentRate: 33530977.16,
          gainLossAmount: 80042.88, // Gain: paid less than booked
        },
        {
          paymentId: 502,
          paymentNo: 'CR.2026.01.00005',
          paymentDate: '2026-01-15',
          description: 'Penerimaan Penjualan',
          invoiceNo: 'SI.2025.11.099',
          transactionType: 'Sales Receipt',
          amountInvoiceRate: 15000000.0,
          amountCurrentRate: 14950000.0,
          gainLossAmount: -50000.0, // Loss: received less than booked
        },
        {
          paymentId: 503,
          paymentNo: 'PP.2026.01.00015',
          paymentDate: '2026-01-20',
          description: 'Pelunasan Hutang Vendor X',
          invoiceNo: 'PI.2026.01.005',
          transactionType: 'Purchase Payment',
          amountInvoiceRate: 5000000.0,
          amountCurrentRate: 5000100.0,
          gainLossAmount: -100.0, // Loss: paid more (rounding)
        },
        {
          paymentId: 504,
          paymentNo: 'CR.2026.01.00012',
          paymentDate: '2026-01-22',
          description: 'Pembayaran Customer Early Settlement',
          invoiceNo: 'SI.2026.01.020',
          transactionType: 'Sales Receipt',
          amountInvoiceRate: 8500000.0,
          amountCurrentRate: 8650000.0,
          gainLossAmount: 150000.0, // Gain: received more
        },
        {
          paymentId: 505,
          paymentNo: 'PP.2026.01.00025',
          paymentDate: '2026-01-25',
          description: 'Pembayaran dengan Diskon',
          invoiceNo: 'PI.2025.12.088',
          transactionType: 'Purchase Payment',
          amountInvoiceRate: 12000000.0,
          amountCurrentRate: 11880000.0,
          gainLossAmount: 120000.0, // Gain: discount received
        },
        {
          paymentId: 506,
          paymentNo: 'CR.2026.01.00018',
          paymentDate: '2026-01-28',
          description: 'Penerimaan dengan Potongan Bank',
          invoiceNo: 'SI.2026.01.035',
          transactionType: 'Sales Receipt',
          amountInvoiceRate: 6200000.0,
          amountCurrentRate: 6195500.0,
          gainLossAmount: -4500.0, // Loss: bank charges
        },
      ],
      subTotalGainLoss: 296442.88,
      subTotalInvoiceRate: 80311020.04,
      subTotalCurrentRate: 80216477.16,
    },
    {
      currencyName: 'Singapore Dollar',
      currencyCode: 'SGD',
      transactions: [
        {
          paymentId: 507,
          paymentNo: '111.202-03.2016.10.00001',
          paymentDate: '2016-10-12',
          description: 'Pembayaran Pembelian',
          invoiceNo: 'INV-SGD-001',
          transactionType: 'Purchase Payment',
          amountInvoiceRate: 33611020.04,
          amountCurrentRate: 33530977.16,
          gainLossAmount: 80042.88,
        },
      ],
      subTotalGainLoss: 80042.88,
      subTotalInvoiceRate: 33611020.04,
      subTotalCurrentRate: 33530977.16,
    },
  ],
  grandTotalGainLoss: 376485.76,
};

/**
 * Filter function for realized gain/loss data
 */
export function filterRealizedGainLoss(
  data: RealizedGainLossData,
  filters: {
    startDate?: Date;
    endDate?: Date;
    currencyCode?: string;
  },
): RealizedGainLossData {
  const { startDate, endDate, currencyCode } = filters;

  // console.log('Filtering Realized Gain Loss Data...');

  let filteredGroups = data.groupedData.map(group => {
    let filteredTransactions = group.transactions;

    // Filter by date range
    if (startDate || endDate) {
      filteredTransactions = filteredTransactions.filter(tx => {
        const txDate = new Date(tx.paymentDate);
        const matchStart = !startDate || txDate >= startDate;
        const matchEnd = !endDate || txDate <= endDate;
        return matchStart && matchEnd;
      });
    }

    // Recalculate subtotal
    const subTotalGainLoss = filteredTransactions.reduce(
      (sum, tx) => sum + (tx.gainLossAmount || 0),
      0,
    );
    const subTotalInvoiceRate = filteredTransactions.reduce(
      (sum, tx) => sum + (tx.amountInvoiceRate || 0),
      0,
    );
    const subTotalCurrentRate = filteredTransactions.reduce(
      (sum, tx) => sum + (tx.amountCurrentRate || 0),
      0,
    );

    return {
      ...group,
      transactions: filteredTransactions,
      subTotalGainLoss,
      subTotalInvoiceRate,
      subTotalCurrentRate,
    };
  });

  // Filter by currency
  if (currencyCode && currencyCode !== 'ALL') {
    filteredGroups = filteredGroups.filter(
      group => group.currencyCode === currencyCode,
    );
  }

  // Remove empty groups
  filteredGroups = filteredGroups.filter(
    group => group.transactions.length > 0,
  );

  // Calculate grand total
  const grandTotalGainLoss = filteredGroups.reduce(
    (sum, group) => sum + group.subTotalGainLoss,
    0,
  );

  return {
    ...data,
    groupedData: filteredGroups,
    grandTotalGainLoss,
  };
}
