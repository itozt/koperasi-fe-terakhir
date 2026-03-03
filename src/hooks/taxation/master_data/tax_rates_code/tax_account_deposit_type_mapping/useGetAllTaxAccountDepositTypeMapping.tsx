import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxAccountDepositTypeMapping } from './types';

export const useGetAllTaxAccountDepositTypeMapping = (
  params: {
    includeDeleted?: boolean;
    includeRelations?: boolean;
    sortBy?: string;
    sortDir?: 'ASC' | 'DESC';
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
    queryKey: ['listTaxAccountDepositTypeMappings', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-account-deposit-type-mapping/all',
        {},
        { params: queryParams },
      );
      // backend returns { data: { data: [...], total } }
      const listPayload = data.data?.data || data.data?.rows || data.data;
      const rows: TaxAccountDepositTypeMapping[] = Array.isArray(listPayload)
        ? listPayload
        : [];
      const total = data.data?.total ?? rows.length;
      return { rows, count: total };
    },
  });
};
