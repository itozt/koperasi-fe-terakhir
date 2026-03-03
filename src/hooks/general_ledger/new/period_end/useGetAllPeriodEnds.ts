import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { PaginatedResponse } from '@/helpers/utils/api/core';

import { periodEndKeys } from './query-keys';
import type { PeriodEnd, PeriodEndQueryParams } from './types';

export function useGetAllPeriodEnds(
  params?: PeriodEndQueryParams,
): UseQueryResult<PaginatedResponse<PeriodEnd>, Error> {
  return useQuery({
    queryKey: periodEndKeys.list(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();

      if (params?.page) queryString.append('page', params.page.toString());
      if (params?.limit) queryString.append('limit', params.limit.toString());
      if (params?.search) queryString.append('search', params.search);
      if (params?.status) queryString.append('status', params.status);
      if (params?.period_year)
        queryString.append('period_year', params.period_year.toString());
      if (params?.period_month)
        queryString.append('period_month', params.period_month.toString());
      if (params?.sort) queryString.append('sort', params.sort);
      if (params?.order) queryString.append('order', params.order);
      if (params?.only_actve !== undefined)
        queryString.append('only_actve', params.only_actve.toString());
      if (params?.include_deleted !== undefined)
        queryString.append(
          'include_deleted',
          params.include_deleted.toString(),
        );
      if (params?.only_deleted !== undefined)
        queryString.append('only_deleted', params.only_deleted.toString());

      const url = `/period-ends${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      const response = await api.generalLedger.raw<
        PaginatedResponse<PeriodEnd>
      >({
        url,
        method: 'GET',
      });

      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}
