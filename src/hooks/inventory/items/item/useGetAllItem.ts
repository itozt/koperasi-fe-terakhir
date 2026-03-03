import { useQuery } from '@tanstack/react-query';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetAllItem = () => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['listItem'],
    queryFn: async () => {
      const token = Cookies.get('tenant_token');
      const { data } = await AxiosService.AxiosServiceInventory.get('item', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!data.status) {
        await refreshToken();
      }
      return data.data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
