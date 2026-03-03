import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxGroupStructure, TaxGroupStructureForm } from './types';

export const useCreateTaxGroupStructure = () => {
  return useMutation({
    mutationFn: async (payload: TaxGroupStructureForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-group-structure',
        payload,
      );
      return data.data as TaxGroupStructure;
    },
  });
};
