import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxEffectiveRate, TaxEffectiveRateForm } from './types';

export const useUpdateTaxEffectiveRate = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TaxEffectiveRateForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/tax-effective-rate/${id}`,
        payload,
      );
      return data.data as TaxEffectiveRate;
    },
  });
};
