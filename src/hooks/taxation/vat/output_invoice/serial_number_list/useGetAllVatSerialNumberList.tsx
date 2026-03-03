import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InvoiceSerialNumberEntity } from './types';

interface GetAllInvoiceSerialNumberParams {
  includeDeleted?: boolean;
  includeRelation?: boolean | string; // true or comma list e.g. "taxType,taxObjectCode"
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
  filter?: Record<string, unknown>;
}

export const useGetAllInvoiceSerialNumbers = (
  params: GetAllInvoiceSerialNumberParams = {
    includeDeleted: false,
    includeRelation: true,
  },
) => {
  const queryParams: { [key: string]: string | number | boolean | undefined } =
    {
      ...(params.includeDeleted !== undefined && {
        includeDeleted: String(params.includeDeleted),
      }),
      ...(params.includeRelation !== undefined && {
        includeRelation: String(params.includeRelation),
      }),
      ...(params.sortBy ? { sortBy: params.sortBy } : {}),
      ...(params.sortDir ? { sortDir: params.sortDir } : {}),
    };

  // 'filter' (object) must be stringified for backend when provided
  if (params.filter) {
    queryParams.filter = JSON.stringify(params.filter);
  }

  return useQuery({
    queryKey: ['listInvoiceSerialNumbers', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/tax/invoice-serial-number',
        { params: queryParams },
      );
      // Backend shape: { isSuccess, message, status, data: InvoiceSerialNumberEntity[] }
      const rows: InvoiceSerialNumberEntity[] = Array.isArray(data?.data)
        ? (data.data as InvoiceSerialNumberEntity[])
        : [];
      return { rows, count: rows.length };
    },
  });
};
