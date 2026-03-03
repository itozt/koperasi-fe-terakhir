import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  BaseServiceResponse,
  BulkCreateInvoiceSerialNumberResult,
} from './types';

export const useImportInvoiceSerialNumbers = () => {
  return useMutation({
    mutationFn: async (csvContent: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/invoice-serial-number/import',
        { csvContent },
      );
      // Backend returns BaseServiceResponse<BulkCreateInvoiceSerialNumberResult>
      return data as BaseServiceResponse<BulkCreateInvoiceSerialNumberResult>;
    },
  });
};
