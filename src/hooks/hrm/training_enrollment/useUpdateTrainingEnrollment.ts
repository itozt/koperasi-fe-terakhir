import { useMutation } from '@tanstack/react-query';

import { TrainingEnrollmentProperty } from '@/helpers/utils/hrm/training_enrollment';
import AxiosService from '@/services/axiosService';

export const useUpdateTrainingEnrollment = () => {
  return useMutation({
    mutationKey: ['updateTrainingEnrollment'],
    mutationFn: async ({
      pkid,
      data,
    }: {
      pkid: number;
      data: TrainingEnrollmentProperty;
    }) => {
      const response = await AxiosService.AxiosServiceHRM.put(
        `enrollment/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};
