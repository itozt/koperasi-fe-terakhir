import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

// Multipart file upload variant for input invoices
export const useImportCsvInputInvoiceFile = () => {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/input-tax-invoice/import',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      return data?.data;
    },
  });
};

export default useImportCsvInputInvoiceFile;
