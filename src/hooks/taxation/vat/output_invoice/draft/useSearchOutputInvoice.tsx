import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useSearchOutputInvoiceGet = () => {
  return useMutation({
    mutationFn: async (params: Record<string, unknown>) => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        'tax/output-tax-invoice/search',
        { params },
      );
      return data?.data;
    },
  });
};

export const useSearchOutputInvoicePost = () => {
  return useMutation({
    mutationFn: async (body: unknown) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/output-tax-invoice/search',
        body,
      );
      return data?.data;
    },
  });
};
