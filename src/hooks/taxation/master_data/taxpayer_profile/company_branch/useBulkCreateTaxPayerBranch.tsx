import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  TaxpayerBranchBulkCreateResult,
  TaxpayerBranchForm,
} from './types';

export const useBulkCreateTaxpayerBranch = () => {
  return useMutation({
    mutationFn: async (payload: TaxpayerBranchForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/taxpayer-branch/bulk',
        payload,
      );
      return data.data as TaxpayerBranchBulkCreateResult;
    },
  });
};
