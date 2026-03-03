/**
 * useGetCurrencyById
 * Query hook for fetching a single currency by ID
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { currencyKeys } from './query-keys';
import type { Currency } from './types';

/**
 * Fetch a single currency by ID
 */
export function useGetCurrencyById(
  id: number,
  options?: { enabled?: boolean; includeDeleted?: boolean },
): UseQueryResult<Currency, Error> {
  return useQuery({
    queryKey: [...currencyKeys.detail(id), options?.includeDeleted],
    queryFn: async () => {
      const queryString = options?.includeDeleted
        ? '?include_deleted=true'
        : '';
      return api.generalLedger.get<Currency>(`/currency/${id}${queryString}`);
    },
    enabled: options?.enabled ?? !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}
