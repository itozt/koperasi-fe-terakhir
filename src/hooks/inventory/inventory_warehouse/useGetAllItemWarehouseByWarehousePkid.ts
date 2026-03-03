import { useQuery } from '@tanstack/react-query';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetAllItemWarehouseByWarehousePkid = (
  pkid: string | number,
  enabled = true,
) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: [pkid, 'byWarehousePkid'],
    queryFn: async () => {
      const token = getTenantToken();
      const { data } = await AxiosService.AxiosServiceInventory.get(
        `item-warehouse/warehouse/${pkid}`,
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
    enabled: enabled || pkid !== 0,
  });
};
