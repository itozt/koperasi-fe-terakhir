import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestoreDepositTypeCode = () => {
  return useMutation({
    mutationFn: async ({ code }: { code: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.patch(
        `/master/deposit-type-code/restore/${code}`,
      );
      return data.data;
    },
  });
};
