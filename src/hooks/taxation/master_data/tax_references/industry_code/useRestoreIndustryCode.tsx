import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestoreIndustryCode = () => {
  return useMutation({
    mutationFn: async (code: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.patch(
        `master/industry-code/restore/${code}`,
      );
      return data.data;
    },
  });
};
