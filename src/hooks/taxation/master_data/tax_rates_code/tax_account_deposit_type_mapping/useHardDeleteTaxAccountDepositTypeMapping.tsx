import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteTaxAccountDepositTypeMapping = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/master/tax-account-deposit-type-mapping/hard/${id}`,
      );
      return data.data;
    },
  });
};
