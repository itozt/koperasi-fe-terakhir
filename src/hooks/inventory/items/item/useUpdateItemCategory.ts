import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import { ItemCategoryProperty } from '@/helpers/utils/inventory/inventory_item_category';
import AxiosService from '@/services/axiosService';

interface Update {
  pkid: string | number;
  data: ItemCategoryProperty;
}

export const useUpdateItemCategory = () => {
  const { data: refreshToken } = useRefreshToken();

  return useMutation({
    mutationKey: ['updateItemCategoryByPkid'],
    mutationFn: async ({ pkid, data }: Update) => {
      let token = Cookies.get('tenant_token');

      try {
        const response = await AxiosService.AxiosServiceInventory.put(
          `itemCategory/${pkid}`,
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        return response.data;
      } catch (error: unknown) {
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          await refreshToken;
          token = Cookies.get('tenant_token');

          const retryResponse = await AxiosService.AxiosServiceInventory.put(
            `itemCategory/${pkid}`,
            data,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data;
        }

        throw new Error('Error updating Item Category');
      }
    },
  });
};
