import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGenerateBpjsReductions = () => {
  return useMutation({
    mutationKey: ['generateBpjsReductions'],
    mutationFn: async (salarySlipId: string | number) => {
      const response = await AxiosService.AxiosServiceHRM.post(
        `reduction_transaction/generate-bpjs/${salarySlipId}`,
      );
      return response.data;
    },
  });
};
