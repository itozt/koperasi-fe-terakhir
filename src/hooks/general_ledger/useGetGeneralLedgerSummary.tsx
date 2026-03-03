import { useQuery } from '@tanstack/react-query';

import {
  GENERAL_LEDGER_SUMMARY_GRAND_TOTAL,
  GENERAL_LEDGER_SUMMARY_SEED_DATA,
  GeneralLedgerSummaryAccount,
} from '@/lib/mock/seed-data/general-ledger-summary';

export interface UseGetGeneralLedgerSummaryParams {
  startDate?: Date;
  endDate?: Date;
  showZeroBalance?: boolean;
  accountFilter?: string[];
}

export function useGetGeneralLedgerSummary(
  params?: UseGetGeneralLedgerSummaryParams,
) {
  return useQuery({
    queryKey: [
      'general-ledger-summary',
      params?.startDate,
      params?.endDate,
      params?.showZeroBalance,
      params?.accountFilter,
    ],
    queryFn: async () => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));

      let filteredData = [...GENERAL_LEDGER_SUMMARY_SEED_DATA];

      // Filter zero balance accounts if not showing them
      if (!params?.showZeroBalance) {
        filteredData = filteredData.filter(account => {
          const hasBalance =
            account.openingBalance !== 0 ||
            account.debitMutation !== 0 ||
            account.creditMutation !== 0;
          return hasBalance;
        });
      }

      // Filter by account if provided
      if (params?.accountFilter && params.accountFilter.length > 0) {
        filteredData = filteredData.filter(account =>
          params.accountFilter!.includes(account.accountCode),
        );
      }

      return filteredData as GeneralLedgerSummaryAccount[];
    },
    staleTime: 5 * 60 * 1000, //GRANmiTOteLsSEEDA
  });
}

export { GENERAL_LEDGER_SUMMARY_GRAND_TOTAL, GENERAL_LEDGER_SUMMARY_SEED_DATA };
