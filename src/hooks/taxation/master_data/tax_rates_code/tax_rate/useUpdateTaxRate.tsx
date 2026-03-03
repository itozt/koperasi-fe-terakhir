import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxRate, TaxRateForm } from './types';

export const useUpdateTaxRate = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TaxRateForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/tax-rate/${id}`,
        payload,
      );
      return data.data as TaxRate;
    },
  });
};
