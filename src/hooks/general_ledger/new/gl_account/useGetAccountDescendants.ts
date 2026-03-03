import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { glAccountKeys } from './query-keys';
import type { GLAccount } from './types';

export function useGetAccountDescendants(
  id: number,
  options?: { enabled?: boolean; include_deleted?: boolean },
): UseQueryResult<GLAccount[], Error> {
  return useQuery({
    queryKey: glAccountKeys.descendants(id, options?.include_deleted),
    queryFn: async () => {
      const queryString = options?.include_deleted
        ? '?include_deleted=true'
        : '';
      return api.generalLedger.get<GLAccount[]>(
        `/gl-accounts/${id}/descendants${queryString}`,
      );
    },
    enabled: options?.enabled ?? !!id,
    staleTime: 10 * 60 * 1000,
  });
}
