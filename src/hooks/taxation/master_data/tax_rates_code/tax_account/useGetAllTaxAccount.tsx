import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxAccount } from './types';

export const useGetAllTaxAccount = (
  params: {
    includeDeleted?: boolean;
    includeRelation?: boolean | string | string[];
    sortBy?: string;
    sortDir?: 'ASC' | 'DESC';
    filter?: Record<string, unknown> | string;
    [key: string]:
      | string
      | boolean
      | string[]
      | Record<string, unknown>
      | undefined;
  } = {
    includeDeleted: true,
    includeRelation: true,
  },
) => {
  const queryParams = {
    ...params,
    ...(params.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
    ...(params.includeRelation !== undefined && {
      includeRelation: Array.isArray(params.includeRelation)
        ? params.includeRelation.join(',')
        : String(params.includeRelation),
    }),
    ...(params.filter !== undefined && {
      filter:
        typeof params.filter === 'string'
          ? params.filter
          : JSON.stringify(params.filter),
    }),
  };

  return useQuery({
    queryKey: ['listTaxAccounts', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-account/all',
        {},
        { params: queryParams },
      );
      const rows = Array.isArray(data.data)
        ? (data.data as TaxAccount[])
        : Array.isArray(data?.data?.data)
          ? (data.data.data as TaxAccount[])
          : [];
      return { rows, count: rows.length };
    },
  });
};
