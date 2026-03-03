import { useQuery } from '@tanstack/react-query';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetItemCategoryByPkid = (
  pkid: string | number,
  enabled = true,
) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['itemCategory-detail', pkid],
    queryFn: async () => {
      const token = Cookies.get('tenant_token');
      const { data } = await AxiosService.AxiosServiceInventory.get(
        `itemCategory/${pkid}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!data.status) {
        await refreshToken();
      }
      return data.data;
    },
    enabled: enabled,
  });
};
