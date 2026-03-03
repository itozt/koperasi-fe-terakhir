import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  TaxInvoiceAdjustmentDetailResponse,
  TaxInvoiceAdjustmentEntity,
} from './types';

export const useGetTaxInvoiceAdjustment = (id?: string) => {
  return useQuery({
    queryKey: ['taxInvoiceAdjustment', id],
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `tax/tax-invoice-adjustment/${id}`,
      );
      const res = data as TaxInvoiceAdjustmentDetailResponse;
      return res.data as TaxInvoiceAdjustmentEntity;
    },
    enabled: !!id,
  });
};

export default useGetTaxInvoiceAdjustment;
