import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxAccount, TaxAccountForm } from './types';

export const useBulkCreateTaxAccount = () => {
  return useMutation({
    mutationFn: async (payload: TaxAccountForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-account/bulk',
        payload,
      );
      return data.data as TaxAccount[];
    },
  });
};
