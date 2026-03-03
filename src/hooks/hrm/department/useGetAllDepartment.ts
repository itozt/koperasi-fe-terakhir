import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetAllDepartment = () => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['listDepartment'],
    queryFn: async () => {
      let token = Cookies.get('tenant_token');

      try {
        const { data, headers } = await AxiosService.AxiosServiceHRM.get(
          'department',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        return { data: data.data, headers };
      } catch (error: unknown) {
        // If 401 Unauthorized, try refreshing the token and retry the request
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          await refreshToken();
          token = Cookies.get('tenant_token');

          const retryResponse = await AxiosService.AxiosServiceHRM.get(
            'department',
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return {
            data: retryResponse.data.data,
            headers: retryResponse.headers,
          };
        }

        throw new Error('Error fetching Departments');
      }
    },
  });
};
