import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import { InventoryReceiveItemProperty } from '@/helpers/utils/inventory/inventory_receive_item';
import AxiosService from '@/services/axiosService';

interface Update {
  pkid: number | string;
  data: InventoryReceiveItemProperty;
}
export const useUpdateInventoryReceive = () => {
  const { data: refreshToken } = useRefreshToken();
  return useMutation({
    mutationKey: ['useUpdateInventoryReceive'],
    mutationFn: async ({ pkid, data }: Update) => {
      let token = getTenantToken();

      try {
        const response = await AxiosService.AxiosServiceInventory.put(
          `receive/${pkid}`,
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
          token = getTenantToken();

          const retryResponse = await AxiosService.AxiosServiceInventory.put(
            `receive/${pkid}`,
            data,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data;
        }

        throw new Error('Error creating Warehouse');
      }
    },
  });
};
