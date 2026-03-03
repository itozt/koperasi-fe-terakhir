import { useMutation } from '@tanstack/react-query';

import { PerformanceAttributes } from '@/helpers/utils/hrm/performance';
import AxiosService from '@/services/axiosService';

export const useCreatePerformance = () => {
  return useMutation({
    mutationKey: ['createPerformance'],
    mutationFn: async (payload: PerformanceAttributes) => {
      const { data } = await AxiosService.AxiosServiceHRM.post(
        'performance',
        payload,
      );
      return data;
    },
  });
};
