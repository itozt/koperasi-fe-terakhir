import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllCashDisbursement = (
  page: number = 1,
  perPage: number = 10,
  search: string = '',
) => {
  return useQuery({
    queryKey: ['listCashDisbursement', page, perPage, search],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceCashBank.get(
        'cashDisbursement',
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
