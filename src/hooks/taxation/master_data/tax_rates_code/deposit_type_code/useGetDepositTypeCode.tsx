import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { DepositTypeCode } from './types';

export const useGetDepositTypeCode = (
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
    queryKey: ['DepositTypeCodeByCode', code, params],
    enabled: !!code,
    queryFn: async () => {
      if (!code) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/deposit-type-code/${code}`,
        { params },
      );
      return data.data as DepositTypeCode;
    },
  });
};
