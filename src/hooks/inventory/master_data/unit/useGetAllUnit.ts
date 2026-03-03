import { useQuery } from '@tanstack/react-query';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetAllUnit = () => {
  const { data: refreshToken } = useRefreshToken();
  const token = Cookies.get('tenant_token');
  return useQuery({
    queryKey: ['listUnit'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceInventory.get('unit', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!data.status) {
        await refreshToken();
      }
      return data.data;
    },
  });
};
