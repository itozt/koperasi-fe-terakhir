import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestoreOutputInvoice = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `tax/output-tax-invoice/restore/${id}`,
      );
      return data?.data as { success: boolean; message: string };
    },
  });
};
