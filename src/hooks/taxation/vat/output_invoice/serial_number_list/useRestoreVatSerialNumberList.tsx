import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseServiceResponse } from './types';

export const useRestoreInvoiceSerialNumber = () => {
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `/tax/invoice-serial-number/restore/${id}`,
      );
      return data as BaseServiceResponse<null>;
    },
  });
};
