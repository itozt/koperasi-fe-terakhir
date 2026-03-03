import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { InputTaxInvoiceForm } from './types';

export const usePurchaseWebhookCreate = () => {
  return useMutation({
    mutationFn: async (payload: InputTaxInvoiceForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/input-tax-invoice/sync/purchase/webhook',
        payload,
      );
      return data.data;
    },
  });
};

export default usePurchaseWebhookCreate;
