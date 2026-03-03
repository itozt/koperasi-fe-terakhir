import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteTaxEffectiveRate = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/master/tax-effective-rate/hard/${id}`,
      );
      return data.data;
    },
  });
};
