import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxType, TaxTypeForm } from './types';

export const useUpdateTaxType = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TaxTypeForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/tax-type/${id}`,
        payload,
      );
      return data.data as TaxType;
    },
  });
};
