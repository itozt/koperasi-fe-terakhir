import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllCashAccountType = () => {
  return useQuery({
    queryKey: ['listCashAccountType'],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServiceCashBank.get('cashAccount/types');
      return data.data;
    },
  });
};
