import { useQuery } from '@tanstack/react-query';

import {
  GENERAL_JOURNAL_MOCK,
  GeneralJournalEntry,
} from '@/lib/mock/seed-data/general-journal';

interface UseGetGeneralJournalParams {
  startDate?: Date;
  endDate?: Date;
  transactionTypes?: string[];
  journalNo?: string;
}

/**
 * Hook for fetching General Journal Report data
 * Simulates API call with mock data
 */
export const useGetGeneralJournal = (
  params: UseGetGeneralJournalParams = {},
) => {
  return useQuery<GeneralJournalEntry[]>({
    queryKey: ['generalJournal', params],
    queryFn: async () => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));

      let filteredData = [...GENERAL_JOURNAL_MOCK.journalEntries];

      // Filter by transaction types if provided
      if (params.transactionTypes && params.transactionTypes.length > 0) {
        filteredData = filteredData.filter(entry =>
          params.transactionTypes!.includes(entry.transactionType),
        );
      }

      // Filter by journal number if provided
      if (params.journalNo) {
        filteredData = filteredData.filter(entry =>
          entry.journalNo
            .toLowerCase()
            .includes(params.journalNo!.toLowerCase()),
        );
      }

      // Note: Date filtering would be applied on backend in real implementation
      // For mock data, we're using pre-filtered data

      return filteredData;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
