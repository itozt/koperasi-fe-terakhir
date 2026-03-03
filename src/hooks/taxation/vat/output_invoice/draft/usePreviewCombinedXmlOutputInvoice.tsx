import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

/**
 * POST /tax/output-tax-invoice/preview-combined
 * body: { invoiceIds: string[] }
 * returns: { data: xmlString }
 */
export const usePreviewCombinedXmlOutputInvoice = () => {
  return useMutation({
    mutationFn: async (payload: { invoiceIds: string[] }) => {
      const resp = await AxiosService.AxiosServiceTaxation.post(
        'tax/output-tax-invoice/preview-combined',
        payload,
      );
      return resp.data;
    },
  });
};

export default usePreviewCombinedXmlOutputInvoice;
