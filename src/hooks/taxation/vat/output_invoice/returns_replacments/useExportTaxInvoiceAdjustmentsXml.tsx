import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosResponse } from 'axios';

import AxiosService from '@/services/axiosService';

export type ExportFlow = 'returns' | 'replacement';

export const useExportTaxInvoiceAdjustmentsXml = () => {
  const qc = useQueryClient();
  // Return the full axios response object (or throw) so caller can inspect
  // server-provided failure payloads if present.
  return useMutation<
    AxiosResponse<Blob>,
    Error,
    { ids: string[]; flow?: ExportFlow }
  >({
    mutationFn: async ({ ids, flow = 'returns' }) => {
      const prefix = flow === 'replacement' ? 'replacement' : 'returns';
      const resp = await AxiosService.AxiosServiceTaxation.post(
        `tax/tax-invoice-adjustment/${prefix}/export`,
        { ids },
        { responseType: 'blob' as const },
      );
      return resp as AxiosResponse<Blob>;
    },
    onSuccess: () => {
      // exporting can change xml_status / preview payload, refresh list
      qc.invalidateQueries({ queryKey: ['listTaxInvoiceAdjustments'] });
      qc.invalidateQueries({ queryKey: ['taxInvoiceAdjustmentsByOriginal'] });
    },
  });
};

export default useExportTaxInvoiceAdjustmentsXml;
