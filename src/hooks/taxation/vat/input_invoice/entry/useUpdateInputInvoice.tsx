import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InputTaxInvoiceEditForm } from './types';

export const useUpdateInputInvoice = () => {
  return useMutation({
    mutationFn: async (payload: InputTaxInvoiceEditForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `tax/input-tax-invoice/${payload.id}`,
        payload,
      );
      return data.data;
    },
  });
};

export default useUpdateInputInvoice;
