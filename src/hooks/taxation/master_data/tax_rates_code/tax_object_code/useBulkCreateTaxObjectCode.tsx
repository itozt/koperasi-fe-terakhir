import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxObjectCode, TaxObjectCodeForm } from './types';

export const useBulkCreateTaxObjectCode = () => {
  return useMutation({
    mutationFn: async (payload: TaxObjectCodeForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-object-code/bulk',
        payload,
      );
      return data.data as TaxObjectCode[];
    },
  });
};
