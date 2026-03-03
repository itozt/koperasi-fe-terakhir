import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxpayerBranch, TaxpayerBranchListResponse } from './types';

export const useGetAllTaxpayerBranch = (
  params: {
    includeDeleted?: boolean;
    includeRelations?: boolean;
    sortBy?: string;
    sortDirection?: 'ASC' | 'DESC';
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
    queryKey: ['listTaxpayerBranches', queryParams],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServiceTaxation.get<TaxpayerBranchListResponse>(
          '/master/taxpayer-branch/all',
          {
            params: queryParams,
          },
        );
      const payload = data.data;
      return {
        data: (Array.isArray(payload?.data)
          ? payload.data
          : []) as TaxpayerBranch[],
        count: Number.isFinite(payload?.count) ? (payload.count as number) : 0,
      };
    },
  });
};
