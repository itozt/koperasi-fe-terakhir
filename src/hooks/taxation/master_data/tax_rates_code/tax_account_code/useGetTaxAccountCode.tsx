import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxAccountCode } from './types';

export const useGetTaxAccountCode = (
  code: string | undefined,
  params: {
    includeRelation?: boolean | string | string[];
    includeDeleted?: boolean;
  } = {
    includeRelation: true,
    includeDeleted: false,
  },
) => {
  return useQuery({
    queryKey: ['TaxAccountCodeByCode', code, params],
    enabled: !!code,
    queryFn: async () => {
      if (!code) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/tax-account-code/${code}`,
        { params },
      );
      return data.data as TaxAccountCode;
    },
  });
};
