import { useMutation } from '@tanstack/react-query';

import { InventoryWarehouseProperty } from '@/helpers/utils/inventory/inventory_warehouse';
import AxiosService from '@/services/axiosService';

export const useCreateItemWarehouse = () => {
  return useMutation({
    mutationKey: ['createItemWarehouse'],
    mutationFn: async (data: InventoryWarehouseProperty) => {
      const response = await AxiosService.AxiosServiceInventory.post(
        'item-warehouse/',
        data,
      );
      return response.data;
    },
  });
};
