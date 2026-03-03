import { useMutation } from '@tanstack/react-query';

import { TrainingAttributes } from '@/helpers/utils/hrm/training';
import AxiosService from '@/services/axiosService';

export const useUpdateTraining = () => {
  return useMutation({
    mutationKey: ['updateTraining'],
    mutationFn: async ({
      pkid,
      data,
    }: {
      pkid: number;
      data: TrainingAttributes;
    }) => {
      const response = await AxiosService.AxiosServiceHRM.put(
        `training/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};
