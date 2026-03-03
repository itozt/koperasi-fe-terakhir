import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllPurchaseOrder = (
  page: number = 1,
  perPage: number = 10,
  search: string = '',
) => {
  return useQuery({
    queryKey: ['listPurchaseOrder', page, perPage, search],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServicePurchasing.get(
        'purchaseOrder',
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
  });
};
