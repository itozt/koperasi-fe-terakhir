import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteWorkShift = () => {
  return useMutation({
    mutationKey: ['deleteWorkShift'],
    mutationFn: async (pkid: number | string) => {
      const { data } = await AxiosService.AxiosServiceHRM.delete(
        `work_shift/${pkid}`,
      );
      return data;
    },
  });
};
