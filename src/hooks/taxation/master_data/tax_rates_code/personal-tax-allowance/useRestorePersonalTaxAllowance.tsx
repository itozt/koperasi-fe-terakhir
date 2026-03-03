import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestorePersonalTaxAllowance = () => {
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.patch(
        `/master/personal-tax-allowance/restore/${id}`,
      );
      return data.data;
    },
  });
};
