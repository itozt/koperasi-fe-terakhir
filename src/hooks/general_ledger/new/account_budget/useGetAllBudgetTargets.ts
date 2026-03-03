import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { budgetTargetKeys } from './query-keys';
import type { AccountBudgetTarget, BudgetTargetQueryParams } from './types';

export function useGetAllBudgetTargets(params?: BudgetTargetQueryParams) {
  return useQuery({
    queryKey: budgetTargetKeys.list(params),
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.per_page) queryParams.append('per_page', params.per_page);
      if (params?.budget_year)
        queryParams.append('budget_year', params.budget_year.toString());
      if (params?.budget_month)
        queryParams.append('budget_month', params.budget_month.toString());
      if (params?.scope_type)
        queryParams.append('scope_type', params.scope_type);
      if (params?.department_id)
        queryParams.append('department_id', params.department_id.toString());
      if (params?.project_id)
        queryParams.append('project_id', params.project_id.toString());
      if (params?.include_deleted)
        queryParams.append('include_deleted', 'true');
      if (params?.only_deleted) queryParams.append('only_deleted', 'true');
      if (params?.search) queryParams.append('search', params.search);

      const queryString = queryParams.toString();
      const url = `/account-budget-targets${queryString ? `?${queryString}` : ''}`;

      const response = await api.generalLedger.raw<{
        data: AccountBudgetTarget[];
        meta: {
          page: number;
          per_page: number;
          total: number;
          total_pages: number;
        };
      }>({
        url,
        method: 'GET',
      });

      return {
        data: response.data.data,
        ...response.data.meta,
      };
    },
    staleTime: 30 * 1000, // 30 seconds
  });
}
