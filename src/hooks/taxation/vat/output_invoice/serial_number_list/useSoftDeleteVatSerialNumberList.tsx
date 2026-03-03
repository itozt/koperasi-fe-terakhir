import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseServiceResponse } from './types';

export const useSoftDeleteInvoiceSerialNumber = () => {
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/tax/invoice-serial-number/soft/${id}`,
      );
      return data as BaseServiceResponse<null>;
    },
  });
};
