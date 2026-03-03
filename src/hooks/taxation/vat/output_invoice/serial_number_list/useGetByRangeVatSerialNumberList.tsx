import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseServiceResponse, InvoiceSerialNumberEntity } from './types';

export const useGetInvoiceSerialNumbersByRange = (
  range_id: string | undefined,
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
    queryKey: ['InvoiceSerialNumbersByRange', range_id, q],
    enabled: !!range_id,
    queryFn: async () => {
      if (!range_id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/tax/invoice-serial-number/range/${range_id}`,
        { params: q },
      );
      return data as BaseServiceResponse<InvoiceSerialNumberEntity[]>;
    },
  });
};
