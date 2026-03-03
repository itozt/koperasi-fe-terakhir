import { useMutation } from '@tanstack/react-query';

import { WorkShiftProperty } from '@/helpers/utils/hrm/workshift';
import AxiosService from '@/services/axiosService';

export const useCreateWorkShift = () => {
  return useMutation({
    mutationKey: ['createWorkShift'],
    mutationFn: async (data: WorkShiftProperty) => {
      const response = await AxiosService.AxiosServiceHRM.post(
        'work_shift',
        data,
      );
      return response.data;
    },
  });
};
