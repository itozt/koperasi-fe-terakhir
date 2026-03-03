import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllReductionTransaction = () => {
  return useQuery({
    queryKey: ['listReductionTransaction'],
    queryFn: async () => {
      const { data, headers } = await AxiosService.AxiosServiceHRM.get(
        'reduction_transaction',
      );
      return { data: data.data, headers };
    },
  });
};
