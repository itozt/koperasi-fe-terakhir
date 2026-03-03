import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestoreTaxType = () => {
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.patch(
        `/master/tax-type/restore/${id}`,
      );
      return data.data;
    },
  });
};
