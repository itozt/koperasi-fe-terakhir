import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeletePersonalTaxAllowance = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/master/personal-tax-allowance/hard/${id}`,
      );
      return data.data;
    },
  });
};
