import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BulkCreateSerialRangeResponse, SerialRangeInput } from './types';

export const useBulkCreateInvoiceSerialRanges = () => {
  return useMutation({
    mutationFn: async (payload: SerialRangeInput[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/invoice-serial-range/bulk/create',
        payload,
      );
      return data as BulkCreateSerialRangeResponse;
    },
  });
};
