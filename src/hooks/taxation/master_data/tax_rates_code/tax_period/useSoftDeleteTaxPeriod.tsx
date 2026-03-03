import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useSoftDeleteTaxPeriod = () => {
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/master/tax-period/${id}`,
      );
      return data.data;
    },
  });
};
