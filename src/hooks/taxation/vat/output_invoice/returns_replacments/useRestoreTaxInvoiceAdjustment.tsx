import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestoreTaxInvoiceAdjustment = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `tax/tax-invoice-adjustment/${id}/restore`,
      );
      return data.data;
    },
  });
};

export default useRestoreTaxInvoiceAdjustment;
