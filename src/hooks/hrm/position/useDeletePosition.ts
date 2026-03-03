import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useDeletePosition = () => {
  const { data: refreshToken } = useRefreshToken();
  return useMutation({
    mutationKey: ['deletePosition'],
    mutationFn: async (pkid: string | number) => {
      let token = getTenantToken();

      try {
        const response = await AxiosService.AxiosServiceHRM.delete(
          `position/${pkid}`,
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
          token = getTenantToken();

          const retryResponse = await AxiosService.AxiosServiceHRM.delete(
            `position/${pkid}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data;
        }

        throw new Error('Error deleting Position');
      }
    },
  });
};
