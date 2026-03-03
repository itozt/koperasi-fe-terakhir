import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteDepositTypeCode = () => {
  return useMutation({
    mutationFn: async (code: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/master/deposit-type-code/hard/${code}`,
      );
      return data.data;
    },
  });
};
