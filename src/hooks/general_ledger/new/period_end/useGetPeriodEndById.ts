import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { periodEndKeys } from './query-keys';
import type { PeriodEnd } from './types';

export function useGetPeriodEndById(
  id: number,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<PeriodEnd>, Error> {
  return useQuery({
    queryKey: periodEndKeys.detail(id),
    queryFn: async () => {
      const response = await api.generalLedger.raw<ApiResponse<PeriodEnd>>({
        url: `/period-ends/${id}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
  });
}
