import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteTraining = () => {
  return useMutation({
    mutationKey: ['deleteTraining'],
    mutationFn: async (pkid: number) => {
      const { data } = await AxiosService.AxiosServiceHRM.delete(
        `training/${pkid}`,
      );
      return data;
    },
  });
};
