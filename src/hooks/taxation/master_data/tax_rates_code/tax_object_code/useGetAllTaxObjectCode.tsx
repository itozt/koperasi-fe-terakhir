import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxObjectCode } from './types';

export const useGetAllTaxObjectCode = (
  params: {
    includeDeleted?: boolean;
    includeRelation?: boolean | string | string[];
    sortBy?: string;
    sortDir?: 'ASC' | 'DESC';
    [key: string]: string | number | boolean | string[] | undefined;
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
      includeRelation: Array.isArray(params.includeRelation)
        ? params.includeRelation.join(',')
        : String(params.includeRelation),
    }),
  };

  return useQuery({
    queryKey: ['listTaxObjectCodes', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-object-code/all',
        {},
        { params: queryParams },
      );
      const rows = Array.isArray(data.data)
        ? (data.data as TaxObjectCode[])
        : [];
      return { rows, count: rows.length };
    },
  });
};
