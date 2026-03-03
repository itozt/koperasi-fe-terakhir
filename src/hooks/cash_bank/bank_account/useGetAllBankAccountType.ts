import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllBankAccountType = () => {
  return useQuery({
    queryKey: ['listBankAccountType'],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServiceCashBank.get('bankAccount/types');
      return data.data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
