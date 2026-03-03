import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeletePerformance = () => {
  return useMutation({
    mutationKey: ['deletePerformance'],
    mutationFn: async (pkid: number) => {
      const { data } = await AxiosService.AxiosServiceHRM.delete(
        `performance/${pkid}`,
      );
      return data;
    },
  });
};
