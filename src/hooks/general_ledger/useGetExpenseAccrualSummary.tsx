import { useQuery } from '@tanstack/react-query';

import {
  type ExpenseAccrualSummaryData,
  filterExpenseAccrualSummary,
  mockExpenseAccrualSummaryData,
} from '@/lib/mock/seed-data/expense-accrual-summary';

interface UseGetExpenseAccrualSummaryParams {
  startDate?: Date;
  endDate?: Date;
  statusFilter?: string[];
  transactionNo?: string;
}

/**
 * Hook to fetch Expense Accrual Summary report data
 *
 * This report shows expense accrual transactions and their payment status
 */
export function useGetExpenseAccrualSummary(
  params: UseGetExpenseAccrualSummaryParams,
) {
  return useQuery<ExpenseAccrualSummaryData>({
    queryKey: ['expense-accrual-summary', params],
    queryFn: async () => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));

      // Apply filters
      const filteredData = filterExpenseAccrualSummary(
        mockExpenseAccrualSummaryData,
        {
          startDate: params.startDate,
          endDate: params.endDate,
          statusFilter: params.statusFilter,
          transactionNo: params.transactionNo,
        },
      );

      return filteredData;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
