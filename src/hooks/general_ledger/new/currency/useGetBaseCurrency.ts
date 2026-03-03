/**
 * useGetBaseCurrency
 * Query hook for fetching the base currency
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { currencyKeys } from './query-keys';
import type { Currency } from './types';

/**
 * Fetch the base currency (usually IDR)
 */
export function useGetBaseCurrency(): UseQueryResult<Currency, Error> {
  return useQuery({
    queryKey: currencyKeys.base(),
    queryFn: async () => {
      return api.generalLedger.get<Currency>('/currency/base');
    },
    staleTime: 30 * 60 * 1000, // 30 minutes (base currency rarely changes)
  });
}
