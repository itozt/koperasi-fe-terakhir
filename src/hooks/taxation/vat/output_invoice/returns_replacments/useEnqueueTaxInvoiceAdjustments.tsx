import { useMutation, useQueryClient } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export type EnqueueFlow = 'returns' | 'replacement';

/**
 * Enqueue (execute) a batch of adjustments for the specified flow.
 * The backend will create upload_job + upload_job_items and return job metadata.
 */
export const useEnqueueTaxInvoiceAdjustments = () => {
  const qc = useQueryClient();
  return useMutation<unknown, Error, { ids: string[]; flow?: EnqueueFlow }>({
    mutationFn: async (payload: { ids: string[]; flow?: EnqueueFlow }) => {
      const { ids, flow = 'returns' } = payload;
      const prefix = flow === 'replacement' ? 'replacement' : 'returns';
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `tax/tax-invoice-adjustment/${prefix}/enqueue`,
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

export default useEnqueueTaxInvoiceAdjustments;
