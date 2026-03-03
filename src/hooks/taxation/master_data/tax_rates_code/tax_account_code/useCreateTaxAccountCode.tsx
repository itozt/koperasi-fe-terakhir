import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxAccountCode, TaxAccountCodeForm } from './types';

export const useCreateTaxAccountCode = () => {
  return useMutation({
    mutationFn: async (payload: TaxAccountCodeForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-account-code',
        payload,
      );
      return data.data as TaxAccountCode;
    },
  });
};
