import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import { InventoryTransferItemProperty } from '@/helpers/utils/inventory/inventory_transfer_item';
import AxiosService from '@/services/axiosService';

export const useCreateInventoryTransfer = () => {
  const { data: refreshToken } = useRefreshToken();
  return useMutation({
    mutationKey: ['createInventoryTransfer'],
    mutationFn: async (data: InventoryTransferItemProperty) => {
      let token = getTenantToken();

      try {
        const response = await AxiosService.AxiosServiceInventory.post(
          'transfer',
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
            'transfer',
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
