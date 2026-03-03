import { useMutation } from '@tanstack/react-query';
import type { AxiosResponse } from 'axios';

import AxiosService from '@/services/axiosService';

/**
 * POST /tax/output-tax-invoice/export-xml
 * body: { invoiceIds?: string[] } or other filter
 * returns: binary blob response with Content-Disposition filename
 */
export const useExportXmlOutputInvoice = () => {
  return useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const resp: AxiosResponse<Blob> =
        await AxiosService.AxiosServiceTaxation.post(
          'tax/output-tax-invoice/export-xml',
          payload,
          { responseType: 'blob' },
        );
      return resp;
    },
  });
};

export default useExportXmlOutputInvoice;
