import { useMutation, useQueryClient } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGenerateTaxInvoiceAdjustmentOne = () => {
  const qc = useQueryClient();
  return useMutation<unknown, Error, { id: string } | string>({
    mutationFn: async (payload: { id: string } | string) => {
      const id = typeof payload === 'string' ? payload : payload.id;
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `tax/tax-invoice-adjustment/${id}/generate`,
      );
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['listTaxInvoiceAdjustments'] });
      qc.invalidateQueries({ queryKey: ['taxInvoiceAdjustmentsByOriginal'] });
    },
  });
};

export default useGenerateTaxInvoiceAdjustmentOne;
