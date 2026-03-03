import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteIndustryCode = () => {
  return useMutation({
    mutationFn: async (code: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `master/industry-code/hard/${code}`,
      );
      return data.data;
    },
  });
};
