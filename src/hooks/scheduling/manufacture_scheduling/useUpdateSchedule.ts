import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ScheduleProperty } from '@/helpers/utils/scheduling/schedule';
import AxiosService from '@/services/axiosService';

export const useUpdateSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      pkid,
      scheduleData,
    }: {
      pkid: number;
      scheduleData: Partial<ScheduleProperty>;
    }) => {
      const { data } = await AxiosService.AxiosServiceScheduling.put(
        `scheduling/${pkid}`,
        scheduleData,
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listSchedule'] });
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
    },
  });
};
