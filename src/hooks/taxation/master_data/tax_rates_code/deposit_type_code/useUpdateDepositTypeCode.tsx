import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { DepositTypeCode, DepositTypeCodeForm } from './types';

export const useUpdateDepositTypeCode = () => {
  return useMutation({
    mutationFn: async ({
      code,
      payload,
    }: {
      code: string;
      payload: Partial<DepositTypeCodeForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/deposit-type-code/${code}`,
        payload,
      );
      return data.data as DepositTypeCode;
    },
  });
};
