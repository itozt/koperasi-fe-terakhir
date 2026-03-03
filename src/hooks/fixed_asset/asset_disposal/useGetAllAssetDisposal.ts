import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllAssetDisposal = (
  page: number = 1,
  perPage: number = 10,
  search: string = '',
  sortBy: string = 'pkid',
  sortOrder: string = 'asc',
) => {
  return useQuery({
    queryKey: ['listAssetDisposal', page, perPage, search, sortBy, sortOrder],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceFixedAsset.get(
        'asset_disposal',
        {
          params: {
            page,
            per_page: perPage,
            search,
            sort_by: sortBy,
            sort_order: sortOrder,
          },
        },
      );
      return data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
