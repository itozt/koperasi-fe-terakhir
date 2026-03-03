import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxAccount, TaxAccountForm } from './types';

export const useUpdateTaxAccount = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TaxAccountForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/tax-account/${id}`,
        payload,
      );
      return data.data as TaxAccount;
    },
  });
};
