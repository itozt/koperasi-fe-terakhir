import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';
import { accountingPeriodKeys } from '@/hooks/general_ledger/query-keys';

import type { AccountingPeriod } from '@/helpers/utils/general_ledger';

interface GetAllAccountingPeriodFilters {
  page?: number;
  per_page?: number;
  search?: string;
  include_deleted?: boolean;
  only_deleted?: boolean;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

interface ApiResponseMeta {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

interface ApiResponse {
  data: AccountingPeriod[];
  meta: ApiResponseMeta;
}

export const useGetAllAccountingPeriod = (
  filters?: GetAllAccountingPeriodFilters,
) => {
  return useQuery({
    queryKey: accountingPeriodKeys.list(filters),
    queryFn: async () => {
      const response = await api.generalLedger.raw<ApiResponse>({
        url: '/accountingperiod',
        method: 'GET',
        params: filters,
      });
      return response.data;
    },
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
    refetchOnWindowFocus: true,
  });
};
