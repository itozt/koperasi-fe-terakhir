import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteHolidaySchedule = () => {
  return useMutation({
    mutationKey: ['deleteHolidaySchedule'],
    mutationFn: async (pkid: number) => {
      try {
        const response = await AxiosService.AxiosServiceHRM.delete(
          `work_calendar/${pkid}/`,
        );
        return response.data;
      } catch {
        // Console log error
        throw new Error('Error deleting holiday schedule: ');
      }
    },
  });
};
