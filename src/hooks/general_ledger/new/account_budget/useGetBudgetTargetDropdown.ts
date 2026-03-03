import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountBudgetKeys } from './query-keys';
import type {
  BudgetTargetDropdownItem,
  BudgetTargetDropdownQueryParams,
} from './types';

export function useGetBudgetTargetDropdown(
  params?: BudgetTargetDropdownQueryParams,
) {
  return useQuery({
    queryKey: accountBudgetKeys.budgetTargets.dropdown(params),
    queryFn: async () => {
      const queryParams = new URLSearchParams();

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

      const queryString = queryParams.toString();
      const url = `/account-budget-targets/dropdown${queryString ? `?${queryString}` : ''}`;

      const response =
        await api.generalLedger.get<BudgetTargetDropdownItem[]>(url);
      return response;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
