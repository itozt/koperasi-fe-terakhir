import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRestoreLookupValue = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.patch(
        `master/lookup-value/restore/${id}`,
      );
      return data.data;
    },
  });
};
