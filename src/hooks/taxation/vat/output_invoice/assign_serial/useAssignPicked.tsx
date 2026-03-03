import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

type AssignPickedVars = { invoiceId: string; serialId: string };

export function useAssignPicked() {
  return useMutation({
    mutationFn: async (payload: AssignPickedVars) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/invoice-serial-number/assign-picked',
        payload,
      );
      return data.data as unknown;
    },
  });
}
