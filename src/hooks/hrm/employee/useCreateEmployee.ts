import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import { EmployeeProperty } from '@/helpers/utils/hrm/employee';
import AxiosService from '@/services/axiosService';

export const useCreateEmployee = () => {
  const { data: refreshToken } = useRefreshToken();
  return useMutation({
    mutationKey: ['createEmployee'],
    mutationFn: async (data: EmployeeProperty) => {
      let token = Cookies.get('tenant_token');

      try {
        const response = await AxiosService.AxiosServiceHRM.post(
          'employee',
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

          const retryResponse = await AxiosService.AxiosServiceHRM.post(
            'employee',
            data,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data;
        }

        throw new Error('Error creating Employee');
      }
    },
  });
};
