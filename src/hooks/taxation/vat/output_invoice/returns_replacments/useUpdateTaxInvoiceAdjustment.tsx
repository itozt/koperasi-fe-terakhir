import { useMutation, useQueryClient } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxInvoiceAdjustmentInputForm } from './types';

export const useUpdateTaxInvoiceAdjustment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      id: string;
      body: TaxInvoiceAdjustmentInputForm;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `tax/tax-invoice-adjustment/${payload.id}`,
        payload.body,
      );
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['listTaxInvoiceAdjustments'] });
      qc.invalidateQueries({ queryKey: ['taxInvoiceAdjustmentsByOriginal'] });
    },
  });
};

export default useUpdateTaxInvoiceAdjustment;
