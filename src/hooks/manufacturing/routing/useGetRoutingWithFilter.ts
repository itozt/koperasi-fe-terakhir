import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetRoutingWithFilter = (
  filter: string,
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['listRoutingWithFilter'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `routing/headers/filter?${filter}=${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
