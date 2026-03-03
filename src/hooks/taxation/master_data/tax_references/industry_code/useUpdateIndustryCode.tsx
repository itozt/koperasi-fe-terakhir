import { useMutation } from '@tanstack/react-query';

import type { IndustryCodeForm } from '@/hooks/taxation/master_data/tax_references/industry_code/types';

import AxiosService from '@/services/axiosService';

export const useUpdateIndustryCode = () => {
  return useMutation({
    mutationFn: async ({
      code,
      payload,
    }: {
      code: string;
      payload: Omit<IndustryCodeForm, 'code'>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `master/industry-code/${code}`,
        payload,
      );
      return data.data;
    },
  });
};
