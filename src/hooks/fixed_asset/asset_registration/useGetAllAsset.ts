import { useQuery } from '@tanstack/react-query';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetAllAsset = (
  page: number = 1,
  perPage: number = 10,
  search: string = '',
) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['listAsset', page, perPage, search],
    queryFn: async () => {
      const token = Cookies.get('tenant_token');
      const { data } = await AxiosService.AxiosServiceFixedAsset.get('asset', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          page,
          per_page: perPage,
          search,
        },
      });
      if (!data.status) {
        await refreshToken();
      }
      return data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
