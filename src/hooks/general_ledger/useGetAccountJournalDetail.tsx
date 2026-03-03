import { useQuery } from '@tanstack/react-query';

import {
  ACCOUNT_JOURNAL_DETAIL_MOCK,
  AccountJournalDetailAccount,
} from '@/lib/mock/seed-data/account-journal-detail';

interface UseGetAccountJournalDetailParams {
  startDate?: Date;
  endDate?: Date;
  accountFilter?: string[];
  showChildAccountsOnly?: boolean;
}

/**
 * Hook for fetching Account Journal Detail Report data
 * Simulates API call with mock data
 */
export const useGetAccountJournalDetail = (
  params: UseGetAccountJournalDetailParams = {},
) => {
  return useQuery<AccountJournalDetailAccount[]>({
    queryKey: ['accountJournalDetail', params],
    queryFn: async () => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));

      let filteredData = [...ACCOUNT_JOURNAL_DETAIL_MOCK.accountJournalDetails];

      // Filter by account codes if provided
      if (params.accountFilter && params.accountFilter.length > 0) {
        filteredData = filteredData.filter(account =>
          params.accountFilter!.includes(account.accountCode),
        );
      }

      // Filter child accounts only (exclude header accounts ending in '00')
      if (params.showChildAccountsOnly) {
        filteredData = filteredData.filter(
          account => !account.accountCode.endsWith('00'),
        );
      }

      // Note: Date filtering would be applied on backend in real implementation
      // For mock data, we're using pre-filtered data

      return filteredData;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
