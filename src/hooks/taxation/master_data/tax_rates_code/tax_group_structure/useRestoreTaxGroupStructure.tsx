import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestoreTaxGroupStructure = () => {
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.patch(
        `/master/tax-group-structure/restore/${id}`,
      );
      return data.data;
    },
  });
};
