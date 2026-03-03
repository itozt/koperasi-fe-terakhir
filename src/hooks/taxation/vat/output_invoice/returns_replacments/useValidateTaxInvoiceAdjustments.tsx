import { useMutation, useQueryClient } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export type ValidateFlow = 'returns' | 'replacement';

/**
 * Validate a list of adjustments (returns or replacements).
 * payload can be { ids: string[] } or array body depending on callers.
 */
export const useValidateTaxInvoiceAdjustments = () => {
  const qc = useQueryClient();
  return useMutation<unknown, Error, { ids: string[]; flow?: ValidateFlow }>({
    mutationFn: async (payload: { ids: string[]; flow?: ValidateFlow }) => {
      const { ids, flow = 'returns' } = payload;
      const prefix = flow === 'replacement' ? 'replacement' : 'returns';
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `tax/tax-invoice-adjustment/${prefix}/validate`,
        { ids },
      );
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['listTaxInvoiceAdjustments'] });
      qc.invalidateQueries({ queryKey: ['taxInvoiceAdjustmentsByOriginal'] });
    },
  });
};

export default useValidateTaxInvoiceAdjustments;
