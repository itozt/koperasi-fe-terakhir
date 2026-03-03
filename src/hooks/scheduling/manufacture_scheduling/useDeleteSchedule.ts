import { useMutation, useQueryClient } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (pkid: number) => {
      const { data } = await AxiosService.AxiosServiceScheduling.delete(
        `scheduling/${pkid}`,
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listSchedule'] });
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
    },
  });
};
