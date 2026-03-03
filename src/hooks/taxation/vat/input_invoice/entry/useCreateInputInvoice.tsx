import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InputTaxInvoiceEntity, InputTaxInvoiceForm } from './types';

export const useCreateInputInvoice = () => {
  return useMutation({
    mutationFn: async (payload: InputTaxInvoiceForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/input-tax-invoice',
        payload,
      );
      // backend wraps result in { data: ..., isSuccess, message, status }
      return data as { data: InputTaxInvoiceEntity };
    },
  });
};

export default useCreateInputInvoice;
