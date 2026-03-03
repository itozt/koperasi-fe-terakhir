import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseApiResponse, TaxGroupStructure } from './types';

export const useGetAllTaxGroupStructure = (
  params: {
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
    queryKey: ['listTaxGroupStructures', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get<
        BaseApiResponse<TaxGroupStructure[]>
      >('/master/tax-group-structure', {
        params: queryParams,
      });
      const rows = Array.isArray(data.data) ? data.data : [];
      const count = rows.length;
      return { rows: rows as TaxGroupStructure[], count };
    },
  });
};
