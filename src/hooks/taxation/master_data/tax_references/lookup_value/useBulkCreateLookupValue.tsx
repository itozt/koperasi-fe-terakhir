import { useMutation } from '@tanstack/react-query';

import type { LookupValueForm } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';

import AxiosService from '@/services/axiosService';

export const useBulkCreateLookupValue = () => {
  return useMutation({
    mutationFn: async (payload: LookupValueForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'master/lookup-value/bulk',
        payload,
      );
      return data.data;
    },
  });
};
