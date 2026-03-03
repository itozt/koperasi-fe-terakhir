import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestoreTaxAccountDepositTypeMapping = () => {
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.patch(
        `/master/tax-account-deposit-type-mapping/restore/${id}`,
      );
      return data.data;
    },
  });
};
