import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllSalesDownPaymentInvoice = (
  page: number = 1,
  perPage: number = 10,
  search: string = '',
) => {
  return useQuery({
    queryKey: ['listSalesDownPaymentInvoice', page, perPage, search],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceAccountReceivable.get(
        'salesDownPaymentInvoice',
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
