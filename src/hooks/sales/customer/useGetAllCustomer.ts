import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllCustomer = (
  page: number = 1,
  perPage: number = 10,
  search: string = '',
) => {
  return useQuery({
    queryKey: ['listCustomer', page, perPage, search],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceSales.get('customer', {
        params: {
          page,
          per_page: perPage,
          search,
        },
      });
      return {
        data: data.data,
        meta: data.meta,
      };
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
