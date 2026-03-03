import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InvoiceSerialNumberDetailResponse } from './types';

export const useGetInvoiceSerialNumber = (
  id: string | undefined,
  params: { includeRelation?: boolean | string; includeDeleted?: boolean } = {
    includeRelation: true,
    includeDeleted: false,
  },
) => {
  const q: Record<string, string | number | boolean | undefined> = {
    ...(params.includeRelation !== undefined && {
      includeRelation: String(params.includeRelation),
    }),
    ...(params.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
  };
  return useQuery({
    queryKey: ['InvoiceSerialNumberById', id, q],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/tax/invoice-serial-number/${id}`,
        { params: q },
      );
      // Backend returns BaseServiceResponse<InvoiceSerialNumberEntity>
      return data as InvoiceSerialNumberDetailResponse;
    },
  });
};
