import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useRecalculateSalarySlip = () => {
  return useMutation({
    mutationKey: ['recalculateSalarySlip'],
    mutationFn: async (salarySlipId: string | number) => {
      const response = await AxiosService.AxiosServiceHRM.post(
        `salary-slip/${salarySlipId}/recalculate`,
      );
      return response.data;
    },
  });
};
