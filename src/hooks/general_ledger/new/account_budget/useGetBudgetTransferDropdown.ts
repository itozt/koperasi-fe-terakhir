import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type {
  BudgetTransferDropdownItem,
  BudgetTransferDropdownQueryParams,
} from './types';

export function useGetBudgetTransferDropdown(
  params?: BudgetTransferDropdownQueryParams,
) {
  return useQuery({
    queryKey: accountBudgetKeys.budgetTransfers.dropdown(params),
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (params?.transfer_year)
        queryParams.append('transfer_year', params.transfer_year.toString());
      if (params?.from_month)
        queryParams.append('from_month', params.from_month.toString());
      if (params?.to_month)
        queryParams.append('to_month', params.to_month.toString());
      if (params?.include_deleted)
        queryParams.append('include_deleted', 'true');
      if (params?.only_deleted) queryParams.append('only_deleted', 'true');

      const queryString = queryParams.toString();
      const url = `/account-budget-transfers/dropdown${queryString ? `?${queryString}` : ''}`;

      const response =
        await api.generalLedger.get<BudgetTransferDropdownItem[]>(url);
      return response;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
