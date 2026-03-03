import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useImportCsvInputInvoiceInline = () => {
  return useMutation({
    mutationFn: async (csvContent: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/input-tax-invoice/import',
        { csvContent },
      );
      return data?.data;
    },
  });
};

export default useImportCsvInputInvoiceInline;
