import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { DepositTypeCode, DepositTypeCodeForm } from './types';

export const useCreateDepositTypeCode = () => {
  return useMutation({
    mutationFn: async (payload: DepositTypeCodeForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/deposit-type-code',
        payload,
      );
      return data.data as DepositTypeCode;
    },
  });
};
