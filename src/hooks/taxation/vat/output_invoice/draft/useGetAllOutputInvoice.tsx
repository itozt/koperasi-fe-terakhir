import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  OutputTaxInvoiceEntity,
  OutputTaxInvoiceListResponse,
} from './types';

export type GetAllOutputInvoiceParams = {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
  includeRelation?: string; // e.g., 'relatedSalesInvoice,relatedSalesDownPaymentInvoice'
  includeDeleted?: boolean;
} & Record<string, unknown>;

export const useGetAllOutputInvoice = (params?: GetAllOutputInvoiceParams) => {
  const queryParams = {
    ...params,
    includeRelation:
      params?.includeRelation ||
      'relatedSalesInvoice,relatedSalesDownPaymentInvoice,upload_status',
    ...(params?.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
  } as Record<string, unknown>;

  return useQuery({
    queryKey: ['listOutputInvoices', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        'tax/output-tax-invoice',
        { params: queryParams },
      );
      const res = data as OutputTaxInvoiceListResponse;
      return res.data as OutputTaxInvoiceEntity[];
    },
  });
};
