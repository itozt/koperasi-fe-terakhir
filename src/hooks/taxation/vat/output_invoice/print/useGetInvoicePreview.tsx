import { useQuery } from '@tanstack/react-query';
import type { AxiosResponse } from 'axios';

import AxiosService from '@/services/axiosService';

// GET persisted preview for a single invoice (returns XML text)
export const useGetInvoicePreview = (invoiceId?: string) => {
  return useQuery<AxiosResponse<string>, Error>({
    queryKey: invoiceId
      ? ['output-invoice-preview', invoiceId]
      : ['output-invoice-preview', 'idle'],
    queryFn: async () => {
      if (!invoiceId) throw new Error('invoiceId required');
      const resp: AxiosResponse<string> =
        await AxiosService.AxiosServiceTaxation.get(
          `tax/output-tax-invoice/${encodeURIComponent(invoiceId)}/preview`,
          { responseType: 'text' },
        );
      return resp;
    },
    enabled: !!invoiceId,
  });
};

export default useGetInvoicePreview;
