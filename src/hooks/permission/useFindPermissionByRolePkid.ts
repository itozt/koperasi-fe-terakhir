import { useQuery } from '@tanstack/react-query';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetPermissionByRoleId = (id: number | undefined) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['getERPPermissionByRoleId'],
    queryFn: async () => {
      const token = getTenantToken();
      const response = await AxiosService.AxiosServiceERPAccessManagement.get(
        `/permission/role/${id}?page=1&limit=1000`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (!response.status) {
        await refreshToken();
      }

      return response.data.data;
    },
    enabled: id !== 0,
  });
};
