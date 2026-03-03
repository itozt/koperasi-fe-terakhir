import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useSoftDeleteDepositTypeCode = () => {
  return useMutation({
    mutationFn: async ({ code }: { code: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/master/deposit-type-code/${code}`,
      );
      return data.data;
    },
  });
};
