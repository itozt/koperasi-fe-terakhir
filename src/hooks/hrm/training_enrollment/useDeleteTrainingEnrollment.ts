import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteTrainingEnrollment = () => {
  return useMutation({
    mutationKey: ['deleteTrainingEnrollment'],
    mutationFn: async (pkid: number) => {
      const { data } = await AxiosService.AxiosServiceHRM.delete(
        `enrollment/${pkid}`,
      );
      return data;
    },
  });
};
