import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestoreTaxRate = () => {
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.patch(
        `/master/tax-rate/restore/${id}`,
      );
      return data.data;
    },
  });
};
