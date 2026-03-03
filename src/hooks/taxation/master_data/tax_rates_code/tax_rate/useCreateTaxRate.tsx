import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxRate, TaxRateForm } from './types';

export const useCreateTaxRate = () => {
  return useMutation({
    mutationFn: async (payload: TaxRateForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-rate',
        payload,
      );
      return data.data as TaxRate;
    },
  });
};
