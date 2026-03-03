import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxAccountCode, TaxAccountCodeForm } from './types';

export const useUpdateTaxAccountCode = () => {
  return useMutation({
    mutationFn: async ({
      code,
      payload,
    }: {
      code: string;
      payload: Partial<TaxAccountCodeForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/tax-account-code/${code}`,
        payload,
      );
      return data.data as TaxAccountCode;
    },
  });
};
