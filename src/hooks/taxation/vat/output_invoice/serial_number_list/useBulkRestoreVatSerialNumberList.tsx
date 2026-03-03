import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseServiceResponse } from './types';

export const useBulkRestoreInvoiceSerialNumbers = () => {
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/invoice-serial-number/bulk/restore',
        { ids },
      );
      return data as BaseServiceResponse<null>;
    },
  });
};
