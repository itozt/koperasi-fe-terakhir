import { useQuery } from '@tanstack/react-query';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetAllAssetCategory = (
  page: number = 1,
  perPage: number = 10,
  search: string = '',
  sortBy: string = 'pkid',
  sortOrder: string = 'asc',
) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['listAssetCategory', page, perPage, search, sortBy, sortOrder],
    queryFn: async () => {
      const token = Cookies.get('tenant_token');
      const { data } = await AxiosService.AxiosServiceFixedAsset.get(
        'asset_category',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            page,
            per_page: perPage,
            search,
            sort_by: sortBy,
            sort_order: sortOrder,
          },
        },
      );
      if (!data.status) {
        await refreshToken();
      }
      return data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
