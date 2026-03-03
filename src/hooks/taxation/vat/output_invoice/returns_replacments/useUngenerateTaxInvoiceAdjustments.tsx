import { useMutation, useQueryClient } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export type UngenerateFlow = 'returns' | 'replacement';

/**
 * Ungenerate (clear) XML metadata for a batch of adjustments. Backend will
 * set preview_payload = null, xml_status = null, xml_errors = null for provided ids.
 */
export const useUngenerateTaxInvoiceAdjustments = () => {
  const qc = useQueryClient();
  return useMutation<unknown, Error, { ids: string[]; flow?: UngenerateFlow }>({
    mutationFn: async (payload: { ids: string[]; flow?: UngenerateFlow }) => {
      const { ids, flow = 'returns' } = payload;
      const prefix = flow === 'replacement' ? 'replacement' : 'returns';
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `tax/tax-invoice-adjustment/${prefix}/ungenerate`,
        { ids },
      );
      return data;
    },
    onSuccess: () => {
      // clearing XML metadata affects list; refresh
      qc.invalidateQueries({ queryKey: ['listTaxInvoiceAdjustments'] });
      qc.invalidateQueries({ queryKey: ['taxInvoiceAdjustmentsByOriginal'] });
    },
  });
};

export default useUngenerateTaxInvoiceAdjustments;
