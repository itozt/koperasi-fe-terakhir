import { useMutation } from '@tanstack/react-query';

import type { IndustryCodeForm } from '@/hooks/taxation/master_data/tax_references/industry_code/types';

import AxiosService from '@/services/axiosService';

export const useCreateIndustryCode = () => {
  return useMutation({
    mutationFn: async (payload: IndustryCodeForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'master/industry-code',
        payload,
      );
      return data.data;
    },
  });
};
