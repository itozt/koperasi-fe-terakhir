import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxType, TaxTypeForm } from './types';

export const useBulkCreateTaxType = () => {
  return useMutation({
    mutationFn: async (payload: TaxTypeForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-type/bulk',
        payload,
      );
      return data.data as TaxType[];
    },
  });
};
