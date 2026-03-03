import { useMutation } from '@tanstack/react-query';

import { WorkShiftProperty } from '@/helpers/utils/hrm/workshift';
import AxiosService from '@/services/axiosService';

interface UpdateWorkShiftParams {
  pkid: number;
  data: WorkShiftProperty;
}

export const useUpdateWorkShift = () => {
  return useMutation({
    mutationKey: ['updateWorkShift'],
    mutationFn: async ({ pkid, data }: UpdateWorkShiftParams) => {
      const response = await AxiosService.AxiosServiceHRM.put(
        `work_shift/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};
