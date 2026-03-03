import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetPositionByPkid = (pkid: string | number) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: [pkid],
    queryFn: async () => {
      let token = getTenantToken();

      try {
        const { data } = await AxiosService.AxiosServiceHRM.get(
          `position/${pkid}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        return data.data;
      } catch (error: unknown) {
        // If 401 Unauthorized, try refreshing the token and retry the request
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          await refreshToken();
          token = getTenantToken();

          const retryResponse = await AxiosService.AxiosServiceHRM.get(
            `position/${pkid}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data.data;
        }

        throw new Error('Error fetching Position');
      }
    },
    enabled: !!pkid,
  });
};

export const useGetPositionEmployee = (pkid: string | number) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['position-employees', pkid],
    queryFn: async () => {
      let token = getTenantToken();

      try {
        const { data } = await AxiosService.AxiosServiceHRM.get(
          `position/${pkid}/employees`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        return data.data;
      } catch (error: unknown) {
        // If 401 Unauthorized, try refreshing the token and retry the request
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          await refreshToken();
          token = getTenantToken();

          const retryResponse = await AxiosService.AxiosServiceHRM.get(
            `position/${pkid}/employees`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data.data;
        }

        throw new Error('Error fetching Position Employees');
      }
    },
    enabled: !!pkid,
  });
};
