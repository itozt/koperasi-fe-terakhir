import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  BulkCreateOutputTaxInvoiceResult,
  OutputTaxInvoiceForm,
} from './types';

export const useBulkCreateOutputInvoice = () => {
  return useMutation({
    mutationFn: async (payload: OutputTaxInvoiceForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/output-tax-invoice/bulk/create',
        payload,
      );
      return data.data as BulkCreateOutputTaxInvoiceResult;
    },
  });
};
