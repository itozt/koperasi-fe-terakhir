import { useMutation, useQueryClient } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  TaxInvoiceAdjustmentEntity,
  TaxInvoiceAdjustmentInputForm,
} from './types';

export const useBulkCreateTaxInvoiceAdjustments = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: TaxInvoiceAdjustmentInputForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/tax-invoice-adjustment/bulk',
        payload,
      );
      return data.data as TaxInvoiceAdjustmentEntity[];
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['listTaxInvoiceAdjustments'] });
      qc.invalidateQueries({ queryKey: ['taxInvoiceAdjustmentsByOriginal'] });
    },
  });
};

export default useBulkCreateTaxInvoiceAdjustments;
