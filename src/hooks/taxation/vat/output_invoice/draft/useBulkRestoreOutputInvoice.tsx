import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useBulkRestoreOutputInvoice = () => {
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/output-tax-invoice/bulk/restore',
        { ids },
      );
      return data?.data as { success: boolean; message: string };
    },
  });
};
