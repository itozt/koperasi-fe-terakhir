import { useMutation, useQueryClient } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export type EnqueueFlow = 'returns' | 'replacement';

/**
 * Enqueue (execute) a single adjustment by id for the specified flow.
 */
export const useEnqueueTaxInvoiceAdjustmentOne = () => {
  const qc = useQueryClient();
  return useMutation<unknown, Error, { id: string; flow?: EnqueueFlow }>({
    mutationFn: async (payload: { id: string; flow?: EnqueueFlow }) => {
      const { id, flow = 'returns' } = payload;
      const prefix = flow === 'replacement' ? 'replacement' : 'returns';
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `tax/tax-invoice-adjustment/${prefix}/${id}/enqueue`,
      );
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['listTaxInvoiceAdjustments'] });
      qc.invalidateQueries({ queryKey: ['taxInvoiceAdjustmentsByOriginal'] });
    },
  });
};

export default useEnqueueTaxInvoiceAdjustmentOne;
