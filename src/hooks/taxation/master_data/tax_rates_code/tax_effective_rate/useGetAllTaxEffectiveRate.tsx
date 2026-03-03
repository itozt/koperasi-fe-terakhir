import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxEffectiveRate, TaxEffectiveRateListResponse } from './types';

export const useGetAllTaxEffectiveRate = (
  params: {
    page?: number;
    pageSize?: number;
    includeDeleted?: boolean;
    includeRelations?: boolean;
    [key: string]: string | number | boolean | undefined;
  } = {
    includeDeleted: false,
    includeRelations: true,
  },
) => {
  const queryParams = {
    ...params,
    ...(params.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
    ...(params.includeRelations !== undefined && {
      includeRelations: String(params.includeRelations),
    }),
  };

  return useQuery({
    queryKey: ['listTaxEffectiveRates', queryParams],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServiceTaxation.get<TaxEffectiveRateListResponse>(
          '/master/tax-effective-rate',
          {
            params: queryParams,
          },
        );
      const rows = Array.isArray(data.data?.data) ? data.data.data : [];
      const count =
        typeof data.data?.count === 'number' ? data.data.count : rows.length;
      return { rows: rows as TaxEffectiveRate[], count };
    },
  });
};
