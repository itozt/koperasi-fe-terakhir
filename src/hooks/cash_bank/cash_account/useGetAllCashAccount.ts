import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllCashAccount = (
  page: number = 1,
  perPage: number = 10,
  search: string = '',
  enabled = true,
) => {
  return useQuery({
    queryKey: ['listCashAccount', page, perPage, search],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceCashBank.get(
        'cashAccount',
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
