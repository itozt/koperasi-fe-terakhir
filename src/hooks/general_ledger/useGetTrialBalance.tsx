import { useQuery } from '@tanstack/react-query';

import {
  TRIAL_BALANCE_MOCK,
  TrialBalanceAccount,
} from '@/lib/mock/seed-data/trial-balance';

interface UseGetTrialBalanceParams {
  startDate?: Date;
  endDate?: Date;
  showZeroBalance?: boolean;
  accountFilter?: string[];
}

/**
 * Hook for fetching Trial Balance Report data
 * Simulates API call with mock data
 */
export const useGetTrialBalance = (params: UseGetTrialBalanceParams = {}) => {
  return useQuery<TrialBalanceAccount[]>({
    queryKey: ['trialBalance', params],
    queryFn: async () => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));

      let filteredData = [...TRIAL_BALANCE_MOCK.trialBalanceData];

      // Filter by account codes if provided
      if (params.accountFilter && params.accountFilter.length > 0) {
        filteredData = filteredData.filter(account =>
          params.accountFilter!.includes(account.accountCode),
        );
      }

      // Filter out zero balance accounts if showZeroBalance is false
      if (!params.showZeroBalance) {
        filteredData = filteredData.filter(account => {
          // Keep account if any value is non-zero
          return (
            account.openingDebit !== 0 ||
            account.openingCredit !== 0 ||
            account.mutationDebit !== 0 ||
            account.mutationCredit !== 0 ||
            account.closingDebit !== 0 ||
            account.closingCredit !== 0
          );
        });
      }

      // Note: Date filtering would be applied on backend in real implementation
      // For mock data, we're using pre-calculated balances

      return filteredData;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
