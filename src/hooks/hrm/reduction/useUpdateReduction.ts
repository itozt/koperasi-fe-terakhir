import { useMutation } from '@tanstack/react-query';

import { ReductionProperty } from '@/helpers/utils/hrm/reduction';
import AxiosService from '@/services/axiosService';

interface Update {
  pkid: string | number;
  data: Omit<ReductionProperty, 'pkid'>;
}

export const useUpdateReduction = () => {
  return useMutation({
    mutationKey: ['updateReductionByPkid'],
    mutationFn: async ({ pkid, data }: Update) => {
      try {
        const response = await AxiosService.AxiosServiceHRM.put(
          `reduction/${pkid}`,
          data,
        );
        return response.data;
      } catch {
        // Handle the error here
        // throw error;
      }
    },
  });
};
