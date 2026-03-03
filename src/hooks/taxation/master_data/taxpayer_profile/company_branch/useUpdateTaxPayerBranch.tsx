import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxpayerBranch, TaxpayerBranchForm } from './types';

export const useUpdateTaxpayerBranch = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TaxpayerBranchForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/taxpayer-branch/${id}`,
        payload,
      );
      return data.data as TaxpayerBranch;
    },
  });
};
