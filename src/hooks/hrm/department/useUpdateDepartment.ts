import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import { DepartmentProperty } from '@/helpers/utils/hrm/department';
import AxiosService from '@/services/axiosService';

interface Update {
  pkid: string | number;
  data: DepartmentProperty;
}

export const useUpdateDepartment = () => {
  const { data: refreshToken } = useRefreshToken();
  return useMutation({
    mutationKey: ['updateDepartmentByPkid'],
    mutationFn: async ({ pkid, data }: Update) => {
      let token = Cookies.get('tenant_token');

      try {
        const response = await AxiosService.AxiosServiceHRM.put(
          `department/${pkid}`,
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        return response.data;
      } catch (error: unknown) {
        // If 401 Unauthorized, try refreshing the token and retry the request
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          await refreshToken();
          token = Cookies.get('tenant_token');

          const retryResponse = await AxiosService.AxiosServiceHRM.put(
            `department/${pkid}`,
            data,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data;
        }

        throw new Error('Error updating Department');
      }
    },
  });
};
