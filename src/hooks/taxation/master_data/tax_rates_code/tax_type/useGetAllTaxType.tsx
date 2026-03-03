import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxType, TaxTypeListResponse } from './types';

export const useGetAllTaxType = (
  params: { includeDeleted?: boolean; includeRelation?: boolean } = {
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
    queryKey: ['listTaxTypes', queryParams],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServiceTaxation.get<TaxTypeListResponse>(
          '/master/tax-type',
          {
            params: queryParams,
          },
        );
      const rows = Array.isArray(data.data?.data) ? data.data.data : [];
      return rows as TaxType[];
    },
  });
};
