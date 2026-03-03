import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxAccountCode } from './types';

export const useGetAllTaxAccountCode = (
  params: {
    includeDeleted?: boolean;
    includeRelation?: boolean | string | string[];
    sortBy?: string;
    sortDir?: 'ASC' | 'DESC';
    // allow additional params with broader typing
    [key: string]: unknown;
  } = {
    includeDeleted: false,
    includeRelation: true,
  },
) => {
  const queryParams = {
    ...params,
    ...(params.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
    ...(params.includeRelation !== undefined && {
      includeRelation: String(params.includeRelation),
    }),
  };

  return useQuery({
    queryKey: ['listTaxAccountCodes', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-account-code/all',
        {},
        { params: queryParams },
      );
      const rows = Array.isArray(data.data)
        ? (data.data as TaxAccountCode[])
        : [];
      return { rows, count: rows.length };
    },
  });
};
