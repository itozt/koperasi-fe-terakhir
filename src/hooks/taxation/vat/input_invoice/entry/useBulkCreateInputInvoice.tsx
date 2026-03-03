import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InputTaxInvoiceForm } from './types';

export const useBulkCreateInputInvoice = () => {
  return useMutation({
    mutationFn: async (payload: InputTaxInvoiceForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/input-tax-invoice/bulk/create',
        payload,
      );
      return data.data;
    },
  });
};

export default useBulkCreateInputInvoice;
