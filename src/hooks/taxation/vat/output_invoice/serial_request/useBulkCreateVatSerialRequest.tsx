import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BulkCreateSerialRequestResult, SerialRequestForm } from './types';

// New canonical hook name
export const useBulkCreateSerialRequests = () => {
  return useMutation({
    mutationFn: async (payload: SerialRequestForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/serial-request/bulk/create',
        payload,
      );
      return data.data as BulkCreateSerialRequestResult;
    },
  });
};

// Backward-compatible alias (deprecated). Prefer useBulkCreateSerialRequests.
export const useBulkCreateVatSerialRequest = () =>
  useBulkCreateSerialRequests();
