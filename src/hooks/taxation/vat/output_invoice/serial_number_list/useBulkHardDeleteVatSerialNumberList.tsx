import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseServiceResponse } from './types';

export const useBulkHardDeleteInvoiceSerialNumbers = () => {
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        '/tax/invoice-serial-number/bulk/hard',
        { data: { ids } },
      );
      return data as BaseServiceResponse<null>;
    },
  });
};
