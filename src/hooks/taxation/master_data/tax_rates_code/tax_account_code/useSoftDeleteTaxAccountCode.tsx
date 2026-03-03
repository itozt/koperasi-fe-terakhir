import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useSoftDeleteTaxAccountCode = () => {
  return useMutation({
    mutationFn: async ({ code }: { code: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/master/tax-account-code/${code}`,
      );
      return data.data;
    },
  });
};
