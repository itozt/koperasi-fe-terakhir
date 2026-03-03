import { useMutation } from '@tanstack/react-query';

import type { TaxOfficeForm } from '@/hooks/taxation/master_data/tax_references/tax_office/types';

import AxiosService from '@/services/axiosService';

export const useUpdateTaxOffice = () => {
  return useMutation({
    mutationFn: async ({
      code,
      payload,
    }: {
      code: string;
      payload: Partial<Omit<TaxOfficeForm, 'code'>>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `master/tax-office/${code}`,
        payload,
      );
      return data.data;
    },
  });
};
