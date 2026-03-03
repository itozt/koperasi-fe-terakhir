import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetSalesInvoiceByPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['getSalesInvoiceByPkid', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceAccountReceivable.get(
        `salesInvoice/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
