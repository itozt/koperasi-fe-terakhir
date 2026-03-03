import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export interface MockMachine {
  pkid: number;
  code: string;
  name: string;
  work_center_name: string;
  status: 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE';
  capacity_per_hour?: number;
  description?: string;
}

export const useGetMockMachines = () => {
  const { data: refreshToken } = useRefreshToken();

  return useQuery({
    queryKey: ['mockMachines'],
    queryFn: async (): Promise<MockMachine[]> => {
      let token = getTenantToken();

      try {
        const { data } = await AxiosService.AxiosServiceScheduling.get(
          'scheduling/mock/machines',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        return data.data;
      } catch (error: unknown) {
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          await refreshToken();
          token = getTenantToken();

          const retryResponse = await AxiosService.AxiosServiceScheduling.get(
            'scheduling/mock/machines',
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data.data;
        }

        throw new Error('Error fetching mock machines');
      }
    },
    staleTime: 5 * 60 * 1000,
  });
};
