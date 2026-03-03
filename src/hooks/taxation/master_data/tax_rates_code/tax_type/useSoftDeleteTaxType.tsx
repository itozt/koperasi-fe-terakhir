import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useSoftDeleteTaxType = () => {
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/master/tax-type/${id}`,
      );
      return data.data;
    },
  });
};
