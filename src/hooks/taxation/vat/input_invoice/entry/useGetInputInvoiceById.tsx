import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InputTaxInvoiceEntity } from './types';

export const useGetInputInvoiceById = (
  id?: string,
  params?: Record<string, unknown>,
) => {
  return useQuery({
    queryKey: ['input-invoice', id, params],
    enabled: !!id,
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `tax/input-tax-invoice/${id}`,
        { params },
      );
      return data.data as InputTaxInvoiceEntity;
    },
  });
};

export default useGetInputInvoiceById;
