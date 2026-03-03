import { useMutation } from '@tanstack/react-query';

import { PerformanceAttributes } from '@/helpers/utils/hrm/performance';
import AxiosService from '@/services/axiosService';

export const useUpdatePerformance = () => {
  return useMutation({
    mutationKey: ['updatePerformance'],
    mutationFn: async ({
      pkid,
      data,
    }: {
      pkid: number;
      data: PerformanceAttributes;
    }) => {
      const response = await AxiosService.AxiosServiceHRM.put(
        `performance/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};
