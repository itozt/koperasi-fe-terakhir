import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InvoiceSerialNumberDropdownResponse } from './types';

export const useGetDropdownInvoiceSerialNumber = (params?: {
  includeDeleted?: boolean;
  includeRelation?: boolean | string;
  keyword?: string;
  limit?: number;
}) => {
  const q: Record<string, string | number | boolean | undefined> = {
    ...(params?.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
    ...(params?.includeRelation !== undefined && {
      includeRelation: String(params.includeRelation),
    }),
    ...(params?.keyword ? { keyword: params.keyword } : {}),
    ...(params?.limit ? { limit: params.limit } : {}),
  };
  return useQuery({
    queryKey: ['dropdownInvoiceSerialNumber', q],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/tax/invoice-serial-number/dropdown',
        { params: q },
      );
      return data as InvoiceSerialNumberDropdownResponse;
    },
  });
};
