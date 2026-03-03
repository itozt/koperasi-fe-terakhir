import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InputTaxInvoiceEntity } from './types';

export const useSearchInputInvoices = () => {
  return useMutation({
    mutationFn: async (filter: Record<string, unknown>) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/input-tax-invoice/search',
        filter,
      );
      return data.data as { data: InputTaxInvoiceEntity[]; total: number };
    },
  });
};

export default useSearchInputInvoices;
