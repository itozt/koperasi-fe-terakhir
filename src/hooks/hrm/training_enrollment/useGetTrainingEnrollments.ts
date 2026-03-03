import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetTrainingEnrollments = (pkid: string | number) => {
  return useQuery({
    queryKey: ['training_enrollments', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceHRM.get(
        `training/${pkid}/enrollments`,
      );
      return data.data;
    },
    enabled: !!pkid,
  });
};
