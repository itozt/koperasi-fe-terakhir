import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { Taxpayer, TaxpayerForm } from './types';

export const useCreateTaxPayer = () => {
  return useMutation({
    mutationFn: async (payload: TaxpayerForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/taxpayer',
        payload,
      );
      return data.data as Taxpayer;
    },
  });
};
