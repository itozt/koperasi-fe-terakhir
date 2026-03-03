import { useMutation } from '@tanstack/react-query';
import type { AxiosResponse } from 'axios';

import AxiosService from '@/services/axiosService';

/**
 * GET /tax/output-tax-invoice/:id/preview
 * returns: XML text wrapped in eFakturExport
 */
export const useGetStoredPreviewOutputInvoice = () => {
  return useMutation({
    mutationFn: async (invoiceId: string) => {
      const resp: AxiosResponse<string> =
        await AxiosService.AxiosServiceTaxation.get(
          `tax/output-tax-invoice/${encodeURIComponent(invoiceId)}/preview`,
          { responseType: 'text' },
        );
      return resp;
    },
  });
};

export default useGetStoredPreviewOutputInvoice;
