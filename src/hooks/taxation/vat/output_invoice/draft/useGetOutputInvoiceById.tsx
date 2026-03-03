import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  OutputTaxInvoiceDetailResponse,
  OutputTaxInvoiceEntity,
} from './types';

export const useGetOutputInvoiceById = (
  id?: string,
  includeRelation?: boolean,
) => {
  return useQuery({
    queryKey: ['outputInvoiceDetail', id, includeRelation],
    enabled: Boolean(id),
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `tax/output-tax-invoice/${id}`,
        { params: includeRelation ? { includeRelation } : undefined },
      );
      const res = data as OutputTaxInvoiceDetailResponse;
      return res.data as OutputTaxInvoiceEntity;
    },
  });
};
