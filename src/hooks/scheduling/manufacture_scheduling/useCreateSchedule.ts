import { useMutation, useQueryClient } from '@tanstack/react-query';

import { CreateScheduleRequest } from '@/helpers/utils/scheduling/schedule';
import AxiosService from '@/services/axiosService';

export const useCreateSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (scheduleData: CreateScheduleRequest) => {
      const { data } = await AxiosService.AxiosServiceScheduling.post(
        'scheduling',
        scheduleData,
      );
      return data;
    },
    onSuccess: () => {
      // Invalidate and refetch schedule list
      queryClient.invalidateQueries({ queryKey: ['listSchedule'] });
    },
  });
};

interface OptimalScheduleRequest {
  job_order_detail_pkid: number;
  machine_pkid?: number;
  start_date: string;
  end_date: string;
  operation_name: string;
  required_employees_count?: number;
}

export const useCreateOptimalSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (scheduleData: OptimalScheduleRequest) => {
      const { data } = await AxiosService.AxiosServiceScheduling.post(
        'scheduling/optimal',
        scheduleData,
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listSchedule'] });
    },
    onError: () => {
      // Error will be handled by the component using this hook
    },
  });
};
