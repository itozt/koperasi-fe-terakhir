import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxEffectiveRate, TaxEffectiveRateForm } from './types';

export const useBulkCreateTaxEffectiveRate = () => {
  return useMutation({
    mutationFn: async (payload: TaxEffectiveRateForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-effective-rate/bulk',
        payload,
      );
      return data.data as TaxEffectiveRate[];
    },
  });
};
