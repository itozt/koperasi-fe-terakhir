import { useMutation, useQueryClient } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export type PreviewFlow = 'returns' | 'replacement';

export const usePreviewTaxInvoiceAdjustment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      flow = 'returns',
    }: {
      id: string;
      flow?: PreviewFlow;
    }) => {
      const prefix = flow === 'replacement' ? 'replacement' : 'returns';
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `tax/tax-invoice-adjustment/${prefix}/${id}/preview`,
      );
      return data.data;
    },
    onSuccess: () => {
      // preview generation updates xml_status/preview_payload/xml_errors  on server
      // ensure listing and queries by original invoice are refreshed
      qc.invalidateQueries({ queryKey: ['listTaxInvoiceAdjustments'] });
      qc.invalidateQueries({ queryKey: ['taxInvoiceAdjustmentsByOriginal'] });
    },
  });
};

export default usePreviewTaxInvoiceAdjustment;
