import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestoreTaxPayer = () => {
  return useMutation({
    mutationFn: async (taxpayer_id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `/master/taxpayer/${taxpayer_id}/restore`,
      );
      return data.data;
    },
  });
};
