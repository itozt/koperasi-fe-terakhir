import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestoreSignatory = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `/master/signatory/restore/${id}`,
      );
      return data.data;
    },
  });
};
