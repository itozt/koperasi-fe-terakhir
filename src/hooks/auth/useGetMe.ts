import { useQuery } from '@tanstack/react-query';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetMe = () => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['checkMe'],
    queryFn: async () => {
      const token = getTenantToken();
      const response = await AxiosService.AxiosServiceUserManagement.get(
        '/personal/me',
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
    enabled: localStorage.getItem('@profile/store') !== null,
  });
};
