import { useMutation } from '@tanstack/react-query';

import { ProductionOrderProperty } from '@/helpers/utils/manufacturing/production_order';
import AxiosService from '@/services/axiosService';
interface Update {
  pkid: number | string;
  data: ProductionOrderProperty;
}
export const useUpdateProductionOrder = () => {
  return useMutation({
    mutationKey: ['updateProductionOrderByPkid'],
    mutationFn: async ({ pkid, data }: Update) => {
      const response = await AxiosService.AxiosServiceManufacturing.put(
        `productionOrder/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};
