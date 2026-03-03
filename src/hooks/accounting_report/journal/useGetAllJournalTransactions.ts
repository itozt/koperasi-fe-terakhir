import { useQuery } from '@tanstack/react-query';

import { mockDataStore } from '@/lib/mock/mock-data-store';
import {
  JOURNAL_TRANSACTION_COLLECTION_KEY,
  JOURNAL_TRANSACTION_SEED_DATA,
  type JournalTransaction,
} from '@/lib/mock/seed-data/journal-transaction';

// ============================================================================
// SEED DATA INITIALIZATION
// ============================================================================

function ensureSeeded(): void {
  mockDataStore.seedCollection<JournalTransaction>(
    JOURNAL_TRANSACTION_COLLECTION_KEY,
    JOURNAL_TRANSACTION_SEED_DATA,
  );
}

// ============================================================================
// TYPES
// ============================================================================

interface UseGetAllJournalTransactionsParams {
  startDate?: Date;
  endDate?: Date;
  transactionTypes?: string[];
  refNo?: string;
}

// ============================================================================
// HOOK
// ============================================================================

export const useGetAllJournalTransactions = (
  params: UseGetAllJournalTransactionsParams = {},
  enabled: boolean = true,
) => {
  return useQuery<JournalTransaction[]>({
    queryKey: ['journal-transactions', 'list', params],
    queryFn: async () => {
      ensureSeeded();

      let transactions = mockDataStore.getCollection<JournalTransaction>(
        JOURNAL_TRANSACTION_COLLECTION_KEY,
      );

      // Date range filter
      if (params.startDate) {
        const start = new Date(params.startDate);
        start.setHours(0, 0, 0, 0);
        transactions = transactions.filter(tx => {
          const txDate = new Date(tx.date);
          txDate.setHours(0, 0, 0, 0);
          return txDate >= start;
        });
      }
      if (params.endDate) {
        const end = new Date(params.endDate);
        end.setHours(23, 59, 59, 999);
        transactions = transactions.filter(tx => {
          const txDate = new Date(tx.date);
          txDate.setHours(0, 0, 0, 0);
          return txDate <= end;
        });
      }

      // Transaction type filter
      if (params.transactionTypes && params.transactionTypes.length > 0) {
        // Handle single selection logic if passed as array
        transactions = transactions.filter(tx =>
          params.transactionTypes!.includes(tx.transactionType),
        );
      }

      // Ref number filter
      if (params.refNo) {
        const searchLower = params.refNo.toLowerCase();
        transactions = transactions.filter(tx =>
          tx.transactionNo.toLowerCase().includes(searchLower),
        );
      }

      // Sort by date (newest first)
      transactions.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );

      return transactions;
    },
    enabled,
  });
};
