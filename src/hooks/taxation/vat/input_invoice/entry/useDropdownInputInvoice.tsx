import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InputTaxInvoiceEntity } from './types';

export const useDropdownInputInvoice = (params?: Record<string, unknown>) => {
  return useQuery({
    queryKey: ['input-invoice-dropdown', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        'tax/input-tax-invoice/dropdown',
        { params },
      );
      return data as unknown as { data: InputTaxInvoiceEntity[] };
    },
  });
};

export default useDropdownInputInvoice;
