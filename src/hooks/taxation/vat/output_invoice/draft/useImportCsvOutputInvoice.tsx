import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

// Multipart file upload variant
export const useImportCsvOutputInvoiceFile = () => {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/output-tax-invoice/import',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      return data?.data;
    },
  });
};

// Inline csvContent variant
export const useImportCsvOutputInvoiceInline = () => {
  return useMutation({
    mutationFn: async (csvContent: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/output-tax-invoice/import',
        { csvContent },
      );
      return data?.data;
    },
  });
};
