import { useMutation } from '@tanstack/react-query';
import type { AxiosResponse } from 'axios';

import AxiosService from '@/services/axiosService';

/**
 * POST /tax/output-tax-invoice/download-errors
 * body: { invoiceIds: string[] }
 * returns: CSV text or blob
 */
export const useDownloadErrorsOutputInvoice = () => {
  return useMutation({
    mutationFn: async (payload: { invoiceIds: string[] }) => {
      const resp: AxiosResponse<Blob> =
        await AxiosService.AxiosServiceTaxation.post(
          'tax/output-tax-invoice/download-errors',
          payload,
          { responseType: 'blob' },
        );
      return resp;
    },
  });
};

export default useDownloadErrorsOutputInvoice;
