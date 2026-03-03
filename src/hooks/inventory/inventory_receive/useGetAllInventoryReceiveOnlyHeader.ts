import { useQuery } from '@tanstack/react-query';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetAllInventoryReceiveOnlyHeader = () => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['listInventoryReceive'],
    queryFn: async () => {
      const token = getTenantToken();
      const { data } = await AxiosService.AxiosServiceInventory.get(
        'receive/headers',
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
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
