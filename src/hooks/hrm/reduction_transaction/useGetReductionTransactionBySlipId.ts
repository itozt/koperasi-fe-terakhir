import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetReductionTransactionBySlipId = (salarySlipId: number) => {
  return useQuery({
    queryKey: ['reductionTransactionBySlipId', salarySlipId],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get(
        `reduction_transaction/slip/${salarySlipId}`,
      );
      return response.data.data;
    },
    enabled: !!salarySlipId,
  });
};
