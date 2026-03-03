import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useBulkSoftDeleteInputInvoice = () =>
  useMutation({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        'tax/input-tax-invoice/bulk/soft',
        { data: { ids } },
      );
      return data?.data;
    },
  });

export const useBulkHardDeleteInputInvoice = () =>
  useMutation({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        'tax/input-tax-invoice/bulk/hard',
        { data: { ids } },
      );
      return data?.data;
    },
  });

export const useBulkRestoreInputInvoice = () =>
  useMutation({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/input-tax-invoice/bulk/restore',
        { ids },
      );
      return data?.data;
    },
  });

export const useBulkCreateInputInvoice = () =>
  useMutation({
    mutationFn: async (inputs: unknown[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/input-tax-invoice/bulk/create',
        inputs,
      );
      return data?.data;
    },
  });

export default useBulkSoftDeleteInputInvoice;
