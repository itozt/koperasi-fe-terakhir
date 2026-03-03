import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseServiceResponse } from './types';

export const useBulkSoftDeleteInvoiceSerialNumbers = () => {
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        '/tax/invoice-serial-number/bulk/soft',
        { data: { ids } },
      );
      return data as BaseServiceResponse<null>;
    },
  });
};
