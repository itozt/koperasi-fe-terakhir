import { useMutation } from '@tanstack/react-query';

import type { LookupValueForm } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';

import AxiosService from '@/services/axiosService';

export const useUpdateLookupValue = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Omit<LookupValueForm, 'id'>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `master/lookup-value/${id}`,
        payload,
      );
      return data.data;
    },
  });
};
