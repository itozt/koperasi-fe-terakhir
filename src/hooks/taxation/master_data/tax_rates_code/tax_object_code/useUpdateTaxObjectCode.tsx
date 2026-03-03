import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxObjectCode, TaxObjectCodeForm } from './types';

export const useUpdateTaxObjectCode = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TaxObjectCodeForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/tax-object-code/${id}`,
        payload,
      );
      return data.data as TaxObjectCode;
    },
  });
};
