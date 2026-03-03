import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllTransferRequest = () => {
  return useQuery({
    queryKey: ['listTransferRequest'],
    queryFn: async () => {
      const { data, headers } =
        await AxiosService.AxiosServiceHRM.get('employee_transfer');
      return { data: data.data, headers };
    },
  });
};
