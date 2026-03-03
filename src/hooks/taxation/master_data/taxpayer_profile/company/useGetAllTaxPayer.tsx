import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { Taxpayer, TaxpayerListApiResponse } from './types';

export const useGetAllTaxPayer = (params?: {
  includeDeleted?: boolean;
  includeRelation?: boolean;
}) => {
  const queryParams = {
    ...params,
    ...(params?.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
    ...(params?.includeRelation !== undefined && {
      includeRelation: String(params.includeRelation),
    }),
  };

  return useQuery({
    queryKey: ['listTaxPayers', queryParams],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServiceTaxation.get<TaxpayerListApiResponse>(
          '/master/taxpayer/all',
          {
            params: queryParams,
          },
        );
      const rows = Array.isArray(data.data?.data) ? data.data.data : [];
      return rows as Taxpayer[];
    },
  });
};
