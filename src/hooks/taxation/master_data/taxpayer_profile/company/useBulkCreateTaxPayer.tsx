import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { Taxpayer, TaxpayerForm } from './types';

type BulkCreateVariables = {
  payload: TaxpayerForm[];
  skipDuplicates?: boolean;
};

export const useBulkCreateTaxPayer = () => {
  return useMutation({
    mutationFn: async ({
      payload,
      skipDuplicates = false,
    }: BulkCreateVariables) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `/master/taxpayer/bulk?skipDuplicates=${skipDuplicates}`,
        payload,
      );
      return data.data as Taxpayer[];
    },
  });
};
