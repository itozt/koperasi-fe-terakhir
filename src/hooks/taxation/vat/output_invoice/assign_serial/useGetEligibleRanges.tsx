import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InvoiceSerialRange } from '../serial_ranges/types';

interface EligibleRangeParams {
  branchId?: string;
  invoiceDate?: string;
}

export const useGetEligibleRanges = (params: EligibleRangeParams) => {
  const q: Record<string, string> = {};
  if (params.branchId) q.branch_id = params.branchId;
  if (params.invoiceDate) q.invoice_date = params.invoiceDate;
  return useQuery({
    queryKey: ['EligibleSerialRanges', q],
    enabled: !!params.branchId && !!params.invoiceDate,
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/tax/serial-ranges',
        { params: q },
      );
      const rows: InvoiceSerialRange[] = Array.isArray(data?.data)
        ? data.data
        : [];
      return rows;
    },
  });
};
