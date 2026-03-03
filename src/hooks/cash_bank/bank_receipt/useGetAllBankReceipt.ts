import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllBankReceipt = (
  page: number = 1,
  perPage: number = 10,
  search: string = '',
) => {
  return useQuery({
    queryKey: ['listBankReceipt', page, perPage, search],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceCashBank.get(
        'bankReceipt',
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
  });
};
