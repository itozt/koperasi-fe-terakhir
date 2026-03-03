import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetDepartmentByPkid = (pkid: string | number) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: [pkid],
    queryFn: async () => {
      let token = Cookies.get('tenant_token');

      try {
        const { data } = await AxiosService.AxiosServiceHRM.get(
          `department/${pkid}`,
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
          token = Cookies.get('tenant_token');

          const retryResponse = await AxiosService.AxiosServiceHRM.get(
            `department/${pkid}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data.data;
        }

        throw new Error('Error fetching Department');
      }
    },
    enabled: !!pkid,
  });
};

export const useGetDepartmentPosition = (pkid: string | number) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: [pkid],
    queryFn: async () => {
      let token = Cookies.get('tenant_token');

      try {
        const { data } = await AxiosService.AxiosServiceHRM.get(
          `department/${pkid}/position`,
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
          token = Cookies.get('tenant_token');

          const retryResponse = await AxiosService.AxiosServiceHRM.get(
            `department/${pkid}/position`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data.data;
        }

        throw new Error('Error fetching Department Positions');
      }
    },
    enabled: !!pkid,
  });
};
