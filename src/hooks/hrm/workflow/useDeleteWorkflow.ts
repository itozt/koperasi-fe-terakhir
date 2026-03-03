import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteWorkflow = () => {
  return useMutation({
    mutationKey: ['deleteWorkflow'],
    mutationFn: async (pkid: number) => {
      const { data } = await AxiosService.AxiosServiceHRM.delete(
        `workflow/${pkid}`,
      );
      return data;
    },
  });
};
