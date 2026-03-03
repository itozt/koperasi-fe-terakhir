import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { budgetControlKeys } from '@/hooks/general_ledger/query-keys';

import type { BudgetControl } from '@/helpers/utils/general_ledger/budget_control';

interface GetAllBudgetControlParams {
  page?: number;
  per_page?: number;
  search?: string;
  accounting_period_id?: number;
  coa_id?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  include_deleted?: boolean;
  only_deleted?: boolean;
}

export interface GetAllBudgetControlResponse {
  status: boolean;
  message: string;
  data: BudgetControl[];
  meta: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

export const useGetAllBudgetControl = (
  params: GetAllBudgetControlParams = {},
  enabled = true,
) => {
  return useQuery<GetAllBudgetControlResponse>({
    queryKey: budgetControlKeys.list(params),
    queryFn: async () => {
      const response = await api.generalLedger.raw<GetAllBudgetControlResponse>(
        {
          url: '/budgetcontrol',
          method: 'GET',
          params,
        },
      );
      return response.data;
    },
    enabled,
  });
};
