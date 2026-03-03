import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

/**
 * POST /tax/output-tax-invoice/clear-generated
 * body: { invoiceIds?: string[] } or { invoiceId?: string }
 */
export const useClearGeneratedOutputInvoice = () => {
  return useMutation({
    mutationFn: async (payload: {
      invoiceId?: string;
      invoiceIds?: string[];
    }) => {
      const resp = await AxiosService.AxiosServiceTaxation.post(
        'tax/output-tax-invoice/clear-generated',
        payload,
      );
      return resp;
    },
  });
};

export default useClearGeneratedOutputInvoice;
