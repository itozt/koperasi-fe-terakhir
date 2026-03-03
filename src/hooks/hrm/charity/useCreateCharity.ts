import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import { CharityProperty } from '@/helpers/utils/hrm/charity';
import AxiosService from '@/services/axiosService';

export const useCreateCharity = () => {
  const { data: refreshToken } = useRefreshToken();
  return useMutation({
    mutationKey: ['createCharity'],
    mutationFn: async (data: CharityProperty) => {
      let token = Cookies.get('tenant_token');

      try {
        const response = await AxiosService.AxiosServiceHRM.post('amal', data, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        return response.data;
      } catch (error: unknown) {
        // If 401 Unauthorized, try refreshing the token and retry the request
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          await refreshToken();
          token = Cookies.get('tenant_token');

          const retryResponse = await AxiosService.AxiosServiceHRM.post(
            'amal',
            data,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data;
        }

        throw new Error('Error creating charity');
      }
    },
  });
};
