import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InvoiceSerialNumberEntity } from '../serial_number_list/types';

interface AvailableSerialParams {
  rangeId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export const useGetAvailableSerials = (params: AvailableSerialParams) => {
  const q: Record<string, string | number> = { status: 'AVAILABLE' };
  if (params.rangeId) q.range_id = params.rangeId;
  if (params.search) q.serial_number = params.search;
  if (params.page) q.page = params.page;
  if (params.pageSize) q.pageSize = params.pageSize;
  return useQuery({
    queryKey: ['InvoiceSerialNumbersAvailable', q],
    enabled: !!params.rangeId,
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/tax/serial-numbers',
        { params: q },
      );
      const rows: InvoiceSerialNumberEntity[] = Array.isArray(data?.data)
        ? data.data
        : [];
      const total = typeof data?.total === 'number' ? data.total : rows.length;
      return { rows, total };
    },
  });
};
