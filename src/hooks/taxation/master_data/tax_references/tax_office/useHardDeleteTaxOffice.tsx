import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteTaxOffice = () => {
  return useMutation({
    mutationFn: async (code: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `master/tax-office/hard/${code}`,
      );
      return data.data;
    },
  });
};
