import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InvoiceSerialNumberListResponse } from './types';

export type SearchInvoiceSerialNumberParams = {
  taxpayer_id?: string;
  branch_id?: string;
  year?: number;
  status?: string;
  keyword?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
  includeRelation?: boolean | string;
  includeDeleted?: boolean;
  // allow arbitrary additional filters (e.g. range_id etc.)
  [key: string]:
    | string
    | number
    | boolean
    | Record<string, unknown>
    | undefined;
};

export const useSearchInvoiceSerialNumbers = (
  params: SearchInvoiceSerialNumberParams = {},
  method: 'GET' | 'POST' = 'GET',
) => {
  const q: Record<string, string | number | boolean | undefined> = {};
  if (method === 'GET') {
    Object.keys(params).forEach(k => {
      const v = params[k];
      if (v !== undefined) {
        q[k] =
          typeof v === 'object'
            ? JSON.stringify(v as Record<string, unknown>)
            : String(v as string | number | boolean);
      }
    });
  }
  return useQuery({
    queryKey: ['searchInvoiceSerialNumbers', method, params],
    queryFn: async () => {
      if (method === 'GET') {
        const { data } = await AxiosService.AxiosServiceTaxation.get(
          '/tax/invoice-serial-number/search',
          { params: q },
        );
        return data as InvoiceSerialNumberListResponse;
      }
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/invoice-serial-number/search',
        params,
      );
      return data as InvoiceSerialNumberListResponse;
    },
  });
};
