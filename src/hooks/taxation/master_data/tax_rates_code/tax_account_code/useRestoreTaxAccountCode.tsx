import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestoreTaxAccountCode = () => {
  return useMutation({
    mutationFn: async ({ code }: { code: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.patch(
        `/master/tax-account-code/restore/${code}`,
      );
      return data.data;
    },
  });
};
