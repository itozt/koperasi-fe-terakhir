import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { DepositTypeCode } from './types';

export const useGetAllDepositTypeCode = (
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
    queryKey: ['listDepositTypeCodes', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/deposit-type-code/all',
        { params: queryParams },
      );
      const rows = Array.isArray(data.data)
        ? (data.data as DepositTypeCode[])
        : [];
      return { rows, count: rows.length };
    },
  });
};
