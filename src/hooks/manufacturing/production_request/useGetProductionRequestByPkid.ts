import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetProductionRequestByPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: [pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `productionRequest/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
