import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  BaseServiceResponse,
  BulkCreateInvoiceSerialNumberResult,
  InvoiceSerialNumberForm,
} from './types';

export const useBulkCreateInvoiceSerialNumbers = () => {
  return useMutation({
    mutationFn: async (payload: InvoiceSerialNumberForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/invoice-serial-number/bulk/create',
        payload,
      );
      // Backend returns BaseServiceResponse<BulkCreateInvoiceSerialNumberResult>
      return data as BaseServiceResponse<BulkCreateInvoiceSerialNumberResult>;
    },
  });
};
