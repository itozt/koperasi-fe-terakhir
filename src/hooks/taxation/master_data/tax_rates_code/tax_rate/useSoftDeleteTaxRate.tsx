import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useSoftDeleteTaxRate = () => {
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/master/tax-rate/${id}`,
      );
      return data.data;
    },
  });
};
