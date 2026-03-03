import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useSoftDeleteTaxPayer = () => {
  return useMutation({
    mutationFn: async (taxpayer_id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/master/taxpayer/${taxpayer_id}`,
      );
      return data.data;
    },
  });
};
