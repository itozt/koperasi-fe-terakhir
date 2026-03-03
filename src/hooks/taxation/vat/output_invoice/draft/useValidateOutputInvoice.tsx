import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

/**
 * POST /tax/output-tax-invoice/validate
 * body: { invoiceIds: string[] }
 * returns: JSON { data: [{ id, errors: string[] }, ...] }
 */
export const useValidateOutputInvoice = () => {
  return useMutation({
    mutationFn: async (payload: { invoiceIds: string[] }) => {
      const resp = await AxiosService.AxiosServiceTaxation.post(
        'tax/output-tax-invoice/validate',
        payload,
      );
      return resp.data;
    },
  });
};

export default useValidateOutputInvoice;
