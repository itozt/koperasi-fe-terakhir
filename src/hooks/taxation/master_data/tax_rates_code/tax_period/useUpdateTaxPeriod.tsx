import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxPeriod, TaxPeriodForm } from './types';

export const useUpdateTaxPeriod = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TaxPeriodForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/tax-period/${id}`,
        payload,
      );
      return data.data as TaxPeriod;
    },
  });
};
