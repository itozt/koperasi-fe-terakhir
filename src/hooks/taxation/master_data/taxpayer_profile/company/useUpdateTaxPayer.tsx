import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { Taxpayer, TaxpayerForm } from './types';

export const useUpdateTaxPayer = () => {
  return useMutation({
    mutationFn: async ({
      taxpayer_id,
      payload,
    }: {
      taxpayer_id: string;
      payload: Partial<TaxpayerForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/taxpayer/${taxpayer_id}`,
        payload,
      );
      return data.data as Taxpayer;
    },
  });
};
