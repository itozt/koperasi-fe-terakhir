import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useExportCsvOutputInvoice = () => {
  return useMutation({
    mutationFn: async (params?: Record<string, unknown>) => {
      const merged = {
        includeRelation:
          'upload_status,relatedSalesInvoice,relatedSalesDownPaymentInvoice',
        ...(params || {}),
      } as Record<string, unknown>;
      if (merged.includeDeleted !== undefined) {
        merged.includeDeleted = String(merged.includeDeleted);
      }
      const { data } = await AxiosService.AxiosServiceTaxation.get<string>(
        'tax/output-tax-invoice/export',
        { params: merged, responseType: 'text' },
      );
      return data as string;
    },
  });
};
