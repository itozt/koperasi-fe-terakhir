import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetIssueMaterialByProductionOrderPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['listIssueMaterialDetail'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `issueMaterial/production_order/${pkid}`,
      );

      return data.data;
    },
    enabled: enabled,
  });
};
