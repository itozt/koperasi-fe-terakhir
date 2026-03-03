import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteOutputInvoice = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `tax/output-tax-invoice/hard/${id}`,
      );
      return data?.data as { success: boolean; message: string };
    },
  });
};
