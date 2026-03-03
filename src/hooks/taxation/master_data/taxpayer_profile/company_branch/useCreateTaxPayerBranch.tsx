import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxpayerBranch, TaxpayerBranchForm } from './types';

export const useCreateTaxpayerBranch = () => {
  return useMutation({
    mutationFn: async (payload: TaxpayerBranchForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/taxpayer-branch',
        payload,
      );
      return data.data as TaxpayerBranch;
    },
  });
};
