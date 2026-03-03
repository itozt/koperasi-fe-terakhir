import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useBulkSoftDeleteOutputInvoice = () => {
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        'tax/output-tax-invoice/bulk/soft',
        { data: { ids } },
      );
      return data?.data as { success: boolean; message: string };
    },
  });
};
