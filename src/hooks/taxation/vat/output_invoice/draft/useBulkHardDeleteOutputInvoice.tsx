import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useBulkHardDeleteOutputInvoice = () => {
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        'tax/output-tax-invoice/bulk/hard',
        { data: { ids } },
      );
      return data?.data as { success: boolean; message: string };
    },
  });
};
