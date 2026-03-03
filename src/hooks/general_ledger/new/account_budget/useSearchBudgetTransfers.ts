import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { budgetTransferKeys } from './query-keys';
import type { AccountBudgetTransfer, BudgetTransferQueryParams } from './types';

export function useSearchBudgetTransfers(params?: BudgetTransferQueryParams) {
  return useQuery({
    queryKey: budgetTransferKeys.search(params),
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.per_page) queryParams.append('per_page', params.per_page);
      if (params?.transfer_year)
        queryParams.append('transfer_year', params.transfer_year.toString());
      if (params?.from_month)
        queryParams.append('from_month', params.from_month.toString());
      if (params?.to_month)
        queryParams.append('to_month', params.to_month.toString());
      if (params?.from_account_id)
        queryParams.append(
          'from_account_id',
          params.from_account_id.toString(),
        );
      if (params?.to_account_id)
        queryParams.append('to_account_id', params.to_account_id.toString());

      // Note: Backend search usually checks transaction number or description
      // but here we allow filtering as well

      const queryString = queryParams.toString();
      const url = `/account-budget-transfers/search${queryString ? `?${queryString}` : ''}`;

      const response = await api.generalLedger.get<{
        data: AccountBudgetTransfer[];
        page: number;
        per_page: number;
        total: number;
        total_pages: number;
      }>(url);

      return response;
    },
    enabled: !!params?.transfer_year, // Require at least year
    staleTime: 30 * 1000, // 30 seconds
  });
}
