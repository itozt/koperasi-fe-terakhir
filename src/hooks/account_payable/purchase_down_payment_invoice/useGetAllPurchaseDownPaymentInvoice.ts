import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllPurchaseDownPaymentInvoice = (
  page: number = 1,
  perPage: number = 10,
  search: string = '',
) => {
  return useQuery({
    queryKey: ['ListPurchaseDownPaymentInvoice', page, perPage, search],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceAccountPayable.get(
        'purchaseDownPaymentInvoice',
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
