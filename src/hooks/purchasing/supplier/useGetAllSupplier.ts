import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllSupplier = (
  page: number = 1,
  perPage: number = 10,
  search: string = '',
) => {
  return useQuery({
    queryKey: ['ListSupplier', page, perPage, search],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServicePurchasing.get(
        'supplier',
        {
          params: {
            page,
            per_page: perPage,
            search,
          },
        },
      );
      return {
        data: data.data,
        meta: data.meta,
      };
    },
    refetchOnWindowFocus: false,
  });
};
