import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

type AutoAssignVars = { invoiceId: string; eligibleRangeIds: string[] };

export function useAutoAssign() {
  return useMutation({
    mutationFn: async (payload: AutoAssignVars) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/invoice-serial-number/auto-assign',
        payload,
      );
      return data.data as unknown;
    },
  });
}
