import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useCountSalarySlipWhite = () => {
  return useMutation({
    mutationKey: ['countSalarySlipWhite'],
    mutationFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.post(
        'salary_slip/count_white',
      );
      return response.data;
    },
  });
};
