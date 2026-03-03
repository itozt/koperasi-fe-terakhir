import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxInvoiceAdjustmentEntity } from './types';

export const useListByOriginalInvoiceId = (original_invoice_id?: string) => {
  return useQuery({
    queryKey: ['taxInvoiceAdjustmentsByOriginal', original_invoice_id],
    queryFn: async () => {
      if (!original_invoice_id) return [] as TaxInvoiceAdjustmentEntity[];
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `tax/tax-invoice-adjustment/original/${original_invoice_id}`,
      );
      const res = data as { data: TaxInvoiceAdjustmentEntity[] };
      return res.data as TaxInvoiceAdjustmentEntity[];
    },
    enabled: !!original_invoice_id,
  });
};

export default useListByOriginalInvoiceId;
