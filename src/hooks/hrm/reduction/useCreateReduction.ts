import { useMutation } from '@tanstack/react-query';

import { ReductionProperty } from '@/helpers/utils/hrm/reduction';
import AxiosService from '@/services/axiosService';

export const useCreateReduction = () => {
  return useMutation({
    mutationKey: ['createReduction'],
    mutationFn: async (data: Omit<ReductionProperty, 'pkid'>) => {
      const response = await AxiosService.AxiosServiceHRM.post(
        'reduction',
        data,
      );
      return response.data;
    },
  });
};
