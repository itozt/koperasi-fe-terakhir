import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestoreTaxOffice = () => {
  return useMutation({
    mutationFn: async (code: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.patch(
        `master/tax-office/restore/${code}`,
      );
      return data.data;
    },
  });
};
