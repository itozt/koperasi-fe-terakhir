import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { glAccountKeys } from './query-keys';
import type { GetHierarchyResponse } from './types';

export function useGetAccountHierarchy(
  id: number,
  options?: { enabled?: boolean; include_deleted?: boolean },
): UseQueryResult<GetHierarchyResponse, Error> {
  return useQuery({
    queryKey: glAccountKeys.hierarchy(id, options?.include_deleted),
    queryFn: async () => {
      const queryString = options?.include_deleted
        ? '?include_deleted=true'
        : '';
      return api.generalLedger.get<GetHierarchyResponse>(
        `/gl-accounts/${id}/hierarchy${queryString}`,
      );
    },
    enabled: options?.enabled ?? !!id,
    staleTime: 10 * 60 * 1000,
  });
}
