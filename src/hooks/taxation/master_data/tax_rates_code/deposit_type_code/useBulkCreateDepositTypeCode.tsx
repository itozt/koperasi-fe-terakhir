import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { DepositTypeCode, DepositTypeCodeForm } from './types';

export const useBulkCreateDepositTypeCode = () => {
  return useMutation({
    mutationFn: async (payload: DepositTypeCodeForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/deposit-type-code/bulk',
        payload,
      );
      return data.data as DepositTypeCode[];
    },
  });
};
