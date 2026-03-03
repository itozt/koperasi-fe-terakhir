import { useMutation } from '@tanstack/react-query';

import { TrainingEnrollmentProperty } from '@/helpers/utils/hrm/training_enrollment';
import AxiosService from '@/services/axiosService';

export const useCreateTrainingEnrollment = () => {
  return useMutation({
    mutationKey: ['createTrainingEnrollment'],
    mutationFn: async ({
      pkid,
      payload,
    }: {
      pkid: number;
      payload: TrainingEnrollmentProperty;
    }) => {
      const { data } = await AxiosService.AxiosServiceHRM.post(
        `training/${pkid}/enrollments`,
        payload,
      );
      return data;
    },
  });
};
