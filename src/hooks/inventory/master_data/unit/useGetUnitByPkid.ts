import { useQuery } from '@tanstack/react-query';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetUnitByPkid = (pkid: string | number) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: [pkid],
    queryFn: async () => {
      const token = Cookies.get('tenant_token');
      const { data } = await AxiosService.AxiosServiceInventory.get(
        `unit/${pkid}`,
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
    enabled: pkid != 0,
  });
};
