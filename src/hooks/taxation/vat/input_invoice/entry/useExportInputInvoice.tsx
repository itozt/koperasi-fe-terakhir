import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useExportInputInvoice = () => {
  return useMutation({
    mutationFn: async (params?: Record<string, unknown>) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/input-tax-invoice/export',
        params || {},
        { responseType: 'blob' },
      );
      return data?.data;
    },
  });
};

export default useExportInputInvoice;
