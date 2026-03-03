import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseServiceResponse } from './types';

export const useHardDeleteInvoiceSerialNumber = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/tax/invoice-serial-number/hard/${id}`,
      );
      return data as BaseServiceResponse<null>;
    },
  });
};
