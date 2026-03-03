import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxPeriod, TaxPeriodForm } from './types';

export const useBulkCreateTaxPeriod = () => {
  return useMutation({
    mutationFn: async (payload: TaxPeriodForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-period/bulk',
        payload,
      );
      return data.data as TaxPeriod[];
    },
  });
};
