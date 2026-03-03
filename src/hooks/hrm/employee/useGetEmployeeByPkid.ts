import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetEmployeeByPkid = (pkid: string | number) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['employee', pkid],
    queryFn: async () => {
      let token = Cookies.get('tenant_token');

      try {
        const { data } = await AxiosService.AxiosServiceHRM.get(
          `employee/${pkid}`,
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
            `employee/${pkid}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data.data;
        }

        throw new Error('Error fetching Employee');
      }
    },
    enabled: !!pkid,
  });
};

export const useGetFamilyMemberByEmployee = (pkid: string | number) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['employee-family', pkid],
    queryFn: async () => {
      let token = Cookies.get('tenant_token');

      try {
        const { data } = await AxiosService.AxiosServiceHRM.get(
          `employee/${pkid}/family`,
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
            `employee/${pkid}/family`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data.data;
        }

        throw new Error('Error fetching Employee Family');
      }
    },
    enabled: !!pkid,
  });
};

export const useGetEmployeeDepartment = (pkid: string | number) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: [pkid],
    queryFn: async () => {
      let token = Cookies.get('tenant_token');

      try {
        const { data } = await AxiosService.AxiosServiceHRM.get(
          `employee/${pkid}/department`,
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
            `employee/${pkid}/department`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data.data;
        }

        throw new Error('Error fetching Employee Department');
      }
    },
    enabled: !!pkid,
  });
};
