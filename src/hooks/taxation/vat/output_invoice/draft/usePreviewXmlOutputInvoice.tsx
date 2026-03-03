import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

/**
 * POST /tax/output-tax-invoice/preview-xml
 * body: { invoiceId: string }
 * returns: { data: xmlString }
 */
export const usePreviewXmlOutputInvoice = () => {
  return useMutation({
    mutationFn: async (payload: { invoiceId: string }) => {
      const resp = await AxiosService.AxiosServiceTaxation.post(
        'tax/output-tax-invoice/preview-xml',
        payload,
      );
      return resp.data;
    },
  });
};

export default usePreviewXmlOutputInvoice;
