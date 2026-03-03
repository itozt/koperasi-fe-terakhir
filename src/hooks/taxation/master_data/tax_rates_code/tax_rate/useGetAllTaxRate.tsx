import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxRate } from './types';

interface GetAllTaxRateParams {
  includeDeleted?: boolean;
  includeRelation?: boolean | string; // true or comma list e.g. "taxType,taxObjectCode"
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
  filter?: Record<string, unknown>;
}

export const useGetAllTaxRate = (
  params: GetAllTaxRateParams = {
    includeDeleted: false,
    includeRelation: true,
  },
) => {
  const queryParams: { [key: string]: string | number | boolean | undefined } =
    {
      ...(params.includeDeleted !== undefined && {
        includeDeleted: String(params.includeDeleted),
      }),
      ...(params.includeRelation !== undefined && {
        includeRelation: String(params.includeRelation),
      }),
      ...(params.sortBy ? { sortBy: params.sortBy } : {}),
      ...(params.sortDir ? { sortDir: params.sortDir } : {}),
    };

  // 'filter' (object) must be stringified for backend when provided
  if (params.filter) {
    queryParams.filter = JSON.stringify(params.filter);
  }

  return useQuery({
    queryKey: ['listTaxRates', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-rate/all',
        {},
        { params: queryParams },
      );
      // Backend shape: { isSuccess, message, status, data: { data: TaxRate[], total:number } }
      const listWrapper = data?.data || { data: [], total: 0 };
      const rows: TaxRate[] = Array.isArray(listWrapper.data)
        ? (listWrapper.data as TaxRate[])
        : [];
      return { rows, count: listWrapper.total ?? rows.length };
    },
  });
};
