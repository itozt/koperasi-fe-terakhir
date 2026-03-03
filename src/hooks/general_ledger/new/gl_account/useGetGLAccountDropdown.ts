import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { glAccountKeys } from './query-keys';
import type { GLAccountDropdown } from './types';

export function useGetGLAccountDropdown(params?: {
  account_type_id?: string | string[];
  ancestor_id?: number;
  is_header?: boolean;
  only_suspended?: boolean;
  include_deleted?: boolean;
  only_deleted?: boolean;
  search?: string;
}): UseQueryResult<GLAccountDropdown[], Error> {
  return useQuery({
    queryKey: glAccountKeys.dropdown(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();

      if (params?.account_type_id) {
        if (Array.isArray(params.account_type_id)) {
          params.account_type_id.forEach(id =>
            queryString.append('account_type_id', id),
          );
        } else {
          queryString.append('account_type_id', params.account_type_id);
        }
      }
      if (params?.ancestor_id !== undefined)
        queryString.append('ancestor_id', params.ancestor_id.toString());
      if (params?.is_header !== undefined)
        queryString.append('is_header', params.is_header.toString());
      if (params?.only_suspended !== undefined)
        queryString.append('only_suspended', params.only_suspended.toString());
      if (params?.include_deleted !== undefined)
        queryString.append(
          'include_deleted',
          params.include_deleted.toString(),
        );
      if (params?.only_deleted !== undefined)
        queryString.append('only_deleted', params.only_deleted.toString());
      if (params?.search) queryString.append('search', params.search);

      const url = `/gl-accounts/dropdown${queryString.toString() ? `?${queryString.toString()}` : ''}`;
      return api.generalLedger.get<GLAccountDropdown[]>(url);
    },
    staleTime: 15 * 60 * 1000,
  });
}
