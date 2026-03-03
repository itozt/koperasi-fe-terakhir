import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { PaginatedResponse } from '@/helpers/utils/api/core';

import { glAccountKeys } from './query-keys';
import type { GLAccount, GLAccountQueryParams } from './types';

export function useGetAllGLAccounts(
  params?: GLAccountQueryParams,
): UseQueryResult<PaginatedResponse<GLAccount>, Error> {
  return useQuery({
    queryKey: glAccountKeys.list(params),
    queryFn: async () => {
      const queryString = new URLSearchParams();

      if (params?.page) queryString.append('page', params.page.toString());
      if (params?.per_page)
        queryString.append('per_page', params.per_page.toString());
      if (params?.sort_by) queryString.append('sort_by', params.sort_by);
      if (params?.sort_order)
        queryString.append('sort_order', params.sort_order);
      if (params?.search) queryString.append('search', params.search);
      if (params?.include_deleted !== undefined)
        queryString.append(
          'include_deleted',
          params.include_deleted.toString(),
        );
      if (params?.only_deleted !== undefined)
        queryString.append('only_deleted', params.only_deleted.toString());
      if (params?.is_header !== undefined)
        queryString.append('is_header', params.is_header.toString());
      if (params?.account_type_id)
        queryString.append('account_type_id', params.account_type_id);
      if (params?.ancestor_id !== undefined)
        queryString.append('ancestor_id', params.ancestor_id.toString());
      if (params?.only_suspended !== undefined)
        queryString.append('only_suspended', params.only_suspended.toString());

      const url = `/gl-accounts${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      const response = await api.generalLedger.raw<
        PaginatedResponse<GLAccount>
      >({
        url,
        method: 'GET',
      });

      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}
