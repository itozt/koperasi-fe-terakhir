import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxInvoiceAdjustmentListResponse } from './types';

export type GetAllAdjustmentsParams = {
  page?: number;
  size?: number; // if 0 or negative, request all
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
  includeDeleted?: boolean;
} & Record<string, unknown>;

const makeQueryKey = (params?: GetAllAdjustmentsParams) => [
  'listTaxInvoiceAdjustments',
  params?.page ?? 1,
  params?.size ?? 50,
  params?.sortBy ?? null,
  params?.sortDir ?? null,
  params?.includeDeleted ?? false,
];

export const useGetAllTaxInvoiceAdjustments = (
  params?: GetAllAdjustmentsParams,
) => {
  const qp: Record<string, unknown> = { ...(params || {}) };
  if (params?.includeDeleted !== undefined)
    qp.includeDeleted = String(params.includeDeleted);
  // map 'size' to 'limit' for backend; backend treats limit<=0 as no limit
  if (typeof params?.size === 'number') qp.limit = params.size;

  return useQuery<TaxInvoiceAdjustmentListResponse>({
    queryKey: makeQueryKey(params),
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        'tax/tax-invoice-adjustment',
        { params: qp },
      );
      return data as TaxInvoiceAdjustmentListResponse;
    },
    // keep data fresh for short time to avoid refetch storms when users interact
    staleTime: 5 * 1000, // 5s
  });
};

export default useGetAllTaxInvoiceAdjustments;
