import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { OutputTaxInvoiceDropdownResponse } from './types';

export const useDropdownOutputInvoice = (includeDeleted?: boolean) => {
  const queryParams =
    includeDeleted === undefined
      ? undefined
      : { includeDeleted: String(includeDeleted) };

  return useQuery({
    queryKey: ['dropdownOutputInvoice', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        'tax/output-tax-invoice/dropdown',
        { params: queryParams },
      );
      const res = data as OutputTaxInvoiceDropdownResponse;
      return res.data;
    },
  });
};
