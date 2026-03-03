import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import { InventoryWarehouseProperty } from '@/helpers/utils/inventory/inventory_warehouse';
import AxiosService from '@/services/axiosService';

export const useCreateInventoryWarehouse = () => {
  const { data: refreshToken } = useRefreshToken();
  return useMutation({
    mutationKey: ['createInventoryWarehouse'],
    mutationFn: async (data: InventoryWarehouseProperty) => {
      let token = getTenantToken();

      try {
        const response = await AxiosService.AxiosServiceInventory.post(
          'item-warehouse/',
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

          const retryResponse = await AxiosService.AxiosServiceInventory.post(
            'item-warehouse/',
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
