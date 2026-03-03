import { useMutation } from '@tanstack/react-query';

import type { TaxOfficeForm } from '@/hooks/taxation/master_data/tax_references/tax_office/types';

import AxiosService from '@/services/axiosService';

export const useCreateTaxOffice = () => {
  return useMutation({
    mutationFn: async (payload: TaxOfficeForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'master/tax-office',
        payload,
      );
      return data.data;
    },
  });
};
