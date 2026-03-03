import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { periodEndKeys } from './query-keys';
import type { PeriodEndValidationResult } from './types';

interface ValidateParams {
  period_year: number;
  period_month: number;
}

export function useValidatePeriodEnd(
  params: ValidateParams,
  enabled: boolean = true,
): UseQueryResult<ApiResponse<PeriodEndValidationResult>, Error> {
  return useQuery({
    queryKey: periodEndKeys.validate(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();
      queryString.append('period_year', params.period_year.toString());
      queryString.append('period_month', params.period_month.toString());

      const response = await api.generalLedger.raw<
        ApiResponse<PeriodEndValidationResult>
      >({
        url: `/period-ends/validate?${queryString.toString()}`,
        method: 'GET',
      });

      return response.data;
    },
    enabled: enabled,
    retry: false,
  });
}
