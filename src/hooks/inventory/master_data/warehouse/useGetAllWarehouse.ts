import { useQuery } from '@tanstack/react-query';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetAllWarehouse = () => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['listWarehouse'],
    queryFn: async () => {
      const token = Cookies.get('tenant_token');
      const { data } = await AxiosService.AxiosServiceInventory.get(
        'warehouse',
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
  });
};
