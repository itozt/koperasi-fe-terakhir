import { useMutation } from '@tanstack/react-query';

import { TrainingCreateAttributes } from '@/helpers/utils/hrm/training';
import AxiosService from '@/services/axiosService';

export const useCreateTraining = () => {
  return useMutation({
    mutationKey: ['createTraining'],
    mutationFn: async (payload: TrainingCreateAttributes) => {
      const { data } = await AxiosService.AxiosServiceHRM.post(
        'training',
        payload,
      );
      return data;
    },
  });
};
