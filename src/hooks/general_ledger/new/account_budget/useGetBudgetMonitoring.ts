import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { budgetMonitoringKeys } from './query-keys';
import type {
  BudgetMonitoringItem,
  BudgetMonitoringQueryParams,
} from './types';

export function useGetBudgetMonitoring(params?: BudgetMonitoringQueryParams) {
  return useQuery({
    queryKey: budgetMonitoringKeys.list(params),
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
      if (params?.account_id)
        queryParams.append('account_id', params.account_id.toString());
      if (params?.is_over_budget !== undefined)
        queryParams.append('is_over_budget', params.is_over_budget.toString());
      if (params?.min_utilization)
        queryParams.append(
          'min_utilization',
          params.min_utilization.toString(),
        );
      if (params?.max_utilization)
        queryParams.append(
          'max_utilization',
          params.max_utilization.toString(),
        );
      if (params?.include_deleted)
        queryParams.append('include_deleted', 'true');
      if (params?.only_deleted) queryParams.append('only_deleted', 'true');

      const queryString = queryParams.toString();
      const url = `/account-budget-targets/monitoring${queryString ? `?${queryString}` : ''}`;

      const response = await api.generalLedger.raw<{
        data: {
          data: BudgetMonitoringItem[];
          meta: {
            page: number;
            per_page: number;
            total: number;
            total_pages: number;
          };
        };
      }>({
        url,
        method: 'GET',
      });

      const rootData = response.data;
      const innerData = rootData.data;

      return {
        data: innerData.data || [],
        total: innerData.meta?.total || 0,
        page: innerData.meta?.page || 1,
        perPage: innerData.meta?.per_page || 10,
      };
    },
    staleTime: 30 * 1000, // 30 seconds
  });
}
