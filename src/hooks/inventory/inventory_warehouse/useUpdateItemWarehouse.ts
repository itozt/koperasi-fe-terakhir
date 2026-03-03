import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import { ItemWarehouseProperty } from '@/helpers/utils/inventory/item_warehouse/itemWarehouse';
import AxiosService from '@/services/axiosService';
interface Update {
  pkid: string | number;
  data: ItemWarehouseProperty;
}
export const useUpdateItemWarehouse = () => {
  const { data: refreshToken } = useRefreshToken();
  return useMutation({
    mutationKey: ['updateItemWarehouseByPkid'],
    mutationFn: async ({ pkid, data }: Update) => {
      let token = getTenantToken();

      try {
        const response = await AxiosService.AxiosServiceInventory.put(
          `item-warehouse/${pkid}`,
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
            `item-warehouse/${pkid}`,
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
