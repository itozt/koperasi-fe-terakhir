import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteTaxDocument = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/master/tax-document/hard/${id}`,
      );
      return data.data;
    },
  });
};
