import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BulkSubmitSerialRequestResult } from './types';

export const useBulkSubmitSerialRequests = () => {
  return useMutation({
    mutationFn: async (items: Array<{ id: string }>) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/serial-request/bulk/submit',
        items,
      );
      return data.data as BulkSubmitSerialRequestResult;
    },
  });
};
