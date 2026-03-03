import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllFiscalType = (
  page: number = 1,
  perPage: number = 10,
  search: string = '',
) => {
  return useQuery({
    queryKey: ['listFiscalType', page, perPage, search],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceFixedAsset.get(
        'fiscal_type',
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
