import { useMutation } from '@tanstack/react-query';
import type { AxiosResponse } from 'axios';

import AxiosService from '@/services/axiosService';

export const useExportOutputInvoicesCsv = () => {
  return useMutation({
    mutationFn: async (payload?: Record<string, unknown>) => {
      // backend supports GET /export or POST for filtered download; use POST when payload provided
      if (!payload) {
        const resp: AxiosResponse<Blob> =
          await AxiosService.AxiosServiceTaxation.get(
            'tax/output-tax-invoice/export',
            { responseType: 'blob' },
          );
        return resp;
      }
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

export default useExportOutputInvoicesCsv;
