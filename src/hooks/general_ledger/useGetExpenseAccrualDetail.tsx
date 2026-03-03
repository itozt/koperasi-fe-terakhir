import { useQuery } from '@tanstack/react-query';

import {
  type ExpenseAccrualDetailData,
  filterExpenseAccrualDetail,
  mockExpenseAccrualDetailData,
} from '@/lib/mock/seed-data/expense-accrual-detail';

interface UseGetExpenseAccrualDetailParams {
  startDate?: Date;
  endDate?: Date;
  statusFilter?: string[];
  accountFilter?: string[];
}

/**
 * Hook to fetch Expense Accrual Detail report data
 *
 * This report shows detailed breakdown of expense accrual transactions
 */
export function useGetExpenseAccrualDetail(
  params: UseGetExpenseAccrualDetailParams,
) {
  return useQuery<ExpenseAccrualDetailData>({
    queryKey: ['expense-accrual-detail', params],
    queryFn: async () => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));

      // Apply filters
      const filteredData = filterExpenseAccrualDetail(
        mockExpenseAccrualDetailData,
        {
          startDate: params.startDate,
          endDate: params.endDate,
          statusFilter: params.statusFilter,
          accountFilter: params.accountFilter,
        },
      );

      return filteredData;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
