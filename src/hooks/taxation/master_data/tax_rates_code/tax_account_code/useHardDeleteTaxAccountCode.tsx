import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteTaxAccountCode = () => {
  return useMutation({
    mutationFn: async (code: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/master/tax-account-code/hard/${code}`,
      );
      return data.data;
    },
  });
};
