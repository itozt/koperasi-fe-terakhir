import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InputTaxInvoiceEntity } from './types';

export const useGetInputInvoices = (params?: Record<string, unknown>) => {
  return useQuery({
    queryKey: ['input-invoices', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        'tax/input-tax-invoice',
        {
          params,
        },
      );
      return data.data as InputTaxInvoiceEntity[];
    },
  });
};

export default useGetInputInvoices;
