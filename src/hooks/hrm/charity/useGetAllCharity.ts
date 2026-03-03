import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetAllCharity = () => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['listCharity'],
    queryFn: async () => {
      let token = Cookies.get('tenant_token');

      try {
        const { data, headers } = await AxiosService.AxiosServiceHRM.get(
          'amal',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        return { headers, data: data.data };
      } catch (error: unknown) {
        // If 401 Unauthorized, try refreshing the token and retry the request
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          await refreshToken();
          token = Cookies.get('tenant_token');

          const { data, headers } = await AxiosService.AxiosServiceHRM.get(
            'amal',
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return { headers, data: data.data };
        }

        throw new Error('Error fetching charity');
      }
    },
  });
};
