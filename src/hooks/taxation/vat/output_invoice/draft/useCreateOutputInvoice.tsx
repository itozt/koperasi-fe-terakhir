import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { OutputTaxInvoiceEntity, OutputTaxInvoiceForm } from './types';

export const useCreateOutputInvoice = (_opts?: {
  statusMap?: Record<string, string>;
}) => {
  return useMutation({
    mutationFn: async (payload: OutputTaxInvoiceForm) => {
      // Backend expects `upload_status` as a string code; pass payload through.
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/output-tax-invoice',
        payload,
      );
      return data.data as OutputTaxInvoiceEntity;
    },
  });
};
