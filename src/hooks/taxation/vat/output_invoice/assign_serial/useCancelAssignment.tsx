import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

type CancelVars = { invoiceId: string };

export function useCancelAssignment() {
  return useMutation({
    mutationFn: async (payload: CancelVars) => {
      // NOTE: endpoint name assumed. If backend uses a different route,
      // update this path accordingly.
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/invoice-serial-number/unassign',
        payload,
      );
      return data.data as unknown;
    },
  });
}
