import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useSoftDeleteOutputInvoice = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `tax/output-tax-invoice/soft/${id}`,
      );
      return data?.data as { success: boolean; message: string };
    },
  });
};
