import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxAccount } from './types';

export const useGetTaxAccount = (
  id: string | undefined,
  params: {
    includeRelation?: boolean | string | string[];
    includeDeleted?: boolean;
  } = {
    includeRelation: true,
    includeDeleted: false,
  },
) => {
  return useQuery({
    queryKey: ['TaxAccountById', id, params],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/tax-account/${id}`,
        {
          params: {
            ...params,
            ...(params.includeRelation !== undefined && {
              includeRelation: Array.isArray(params.includeRelation)
                ? params.includeRelation.join(',')
                : String(params.includeRelation),
            }),
            ...(params.includeDeleted !== undefined && {
              includeDeleted: String(params.includeDeleted),
            }),
          },
        },
      );
      return data.data as TaxAccount;
    },
  });
};
