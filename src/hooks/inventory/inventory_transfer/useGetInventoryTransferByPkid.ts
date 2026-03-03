import { useQuery } from '@tanstack/react-query';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetInventoryTransferByPkid = (
  pkid: string | number,
  enabled = true,
) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: [pkid, 'inventoryTransfer'],
    queryFn: async () => {
      const token = getTenantToken();
      const { data } = await AxiosService.AxiosServiceInventory.get(
        `transfer/${pkid}`,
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
