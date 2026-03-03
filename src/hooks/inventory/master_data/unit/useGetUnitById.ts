import { useQuery } from '@tanstack/react-query';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetUnitById = (id: number | null) => {
  const { data: refreshToken } = useRefreshToken();
  const token = Cookies.get('tenant_token');

  return useQuery({
    queryKey: ['unit', id],
    queryFn: async () => {
      if (!id) return null;

      const { data } = await AxiosService.AxiosServiceInventory.get(
        `unit/${id}`,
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
    enabled: !!id && id > 0,
  });
};
