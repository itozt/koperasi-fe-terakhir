import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetTransferMaterialByProductionOrderPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['listTransferMaterialDetail'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `transferMaterial/production_order/${pkid}`,
      );

      return data.data;
    },
    enabled: enabled,
  });
};
