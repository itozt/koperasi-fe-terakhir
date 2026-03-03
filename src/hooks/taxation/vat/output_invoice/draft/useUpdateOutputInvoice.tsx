import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { OutputTaxInvoiceEditForm, OutputTaxInvoiceEntity } from './types';

export const useUpdateOutputInvoice = (_opts?: {
  statusMap?: Record<string, string>;
}) => {
  return useMutation({
    mutationFn: async (payload: OutputTaxInvoiceEditForm) => {
      const { id, ...rest } = payload;
      // Backend expects `upload_status` string code when present; pass through rest as-is.
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `tax/output-tax-invoice/${id}`,
        rest,
      );
      return data.data as OutputTaxInvoiceEntity;
    },
  });
};
