import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { ApiResponse } from '@/helpers/utils/api/core';

import { periodEndKeys } from './query-keys';

interface DropdownItem {
  id: number;
  label: string;
}

interface DropdownParams {
  search?: string;
  limit?: number;
  [key: string]: unknown;
}

export function useGetPeriodEndDropdown(
  params?: DropdownParams,
): UseQueryResult<ApiResponse<DropdownItem[]>, Error> {
  return useQuery({
    queryKey: periodEndKeys.dropdown(params ?? {}),
    queryFn: async () => {
      const safeParams = params ?? {};
      const queryString = new URLSearchParams();
      if (safeParams.search) queryString.append('search', safeParams.search);
      if (safeParams.limit)
        queryString.append('limit', safeParams.limit.toString());

      // Append other params if needed
      Object.keys(safeParams).forEach(key => {
        if (
          key !== 'search' &&
          key !== 'limit' &&
          safeParams[key] !== undefined
        ) {
          queryString.append(key, String(safeParams[key]));
        }
      });

      const response = await api.generalLedger.raw<ApiResponse<DropdownItem[]>>(
        {
          url: `/period-ends/dropdown?${queryString.toString()}`,
          method: 'GET',
        },
      );

      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}
