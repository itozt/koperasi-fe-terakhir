import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllAllowanceTransaction = () => {
  return useQuery({
    queryKey: ['listAllowanceTransaction'],
    queryFn: async () => {
      const { data, headers } = await AxiosService.AxiosServiceHRM.get(
        'allowance_transaction',
      );
      return { data: data.data, headers };
    },
  });
};
