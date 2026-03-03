import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllBankAccount = (
  page: number = 1,
  perPage: number = 10,
  search: string = '',
  enabled = true,
) => {
  return useQuery({
    queryKey: ['listBankAccount', page, perPage, search],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceCashBank.get(
        'bankAccount',
        {
          params: {
            page,
            per_page: perPage,
            search,
          },
        },
      );
      return data;
    },
    enabled,
    staleTime: 0,
  });
};
