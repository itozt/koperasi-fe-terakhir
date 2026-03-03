import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteTaxPayer = () => {
  return useMutation({
    mutationFn: async (taxpayer_id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/master/taxpayer/${taxpayer_id}/hard`,
      );
      return data.data;
    },
  });
};
