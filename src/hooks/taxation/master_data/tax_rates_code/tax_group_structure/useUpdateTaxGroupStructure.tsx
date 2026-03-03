import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxGroupStructure, TaxGroupStructureForm } from './types';

export const useUpdateTaxGroupStructure = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TaxGroupStructureForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/tax-group-structure/${id}`,
        payload,
      );
      return data.data as TaxGroupStructure;
    },
  });
};
