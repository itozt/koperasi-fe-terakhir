import { useMutation, useQueryClient } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export type GenerateFlow = 'returns' | 'replacement';

/**
 * Generate (persist) XML for a batch of adjustments. This will call the backend
 * endpoint which persists preview_payload and marks xml_status accordingly.
 */
export const useGenerateTaxInvoiceAdjustments = () => {
  const qc = useQueryClient();
  return useMutation<unknown, Error, { ids: string[]; flow?: GenerateFlow }>({
    mutationFn: async (payload: { ids: string[]; flow?: GenerateFlow }) => {
      const { ids, flow = 'returns' } = payload;
      const prefix = flow === 'replacement' ? 'replacement' : 'returns';
      // return full response so caller can inspect 207/failed payloads if any
      const resp = await AxiosService.AxiosServiceTaxation.post(
        `tax/tax-invoice-adjustment/${prefix}/generate`,
        { ids },
      );
      return resp.data;
    },
    onSuccess: () => {
      // generation changes xml_status / preview_payload, refresh list
      qc.invalidateQueries({ queryKey: ['listTaxInvoiceAdjustments'] });
      qc.invalidateQueries({ queryKey: ['taxInvoiceAdjustmentsByOriginal'] });
    },
  });
};

export default useGenerateTaxInvoiceAdjustments;
