import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { periodEndKeys } from './query-keys';
import type { PeriodEndSummary } from './types';

export function useGetPeriodEndSummary(
  id: number,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<PeriodEndSummary>, Error> {
  return useQuery({
    queryKey: periodEndKeys.summary(id),
    queryFn: async () => {
      const response = await api.generalLedger.raw<
        ApiResponse<PeriodEndSummary>
      >({
        url: `/period-ends/${id}/summary`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
  });
}
