import { useQuery } from '@tanstack/react-query';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetAllInventoryTransferOnlyHeader = () => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['listInventoryTransfer'],
    queryFn: async () => {
      const token = getTenantToken();
      const { data } = await AxiosService.AxiosServiceInventory.get(
        'transfer/headers',
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!data.status) {
        await refreshToken();
      }

      return data.data;
    },
  });
};
