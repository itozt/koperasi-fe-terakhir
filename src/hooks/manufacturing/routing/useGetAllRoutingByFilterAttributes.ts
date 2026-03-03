import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllRoutingByFilterAttributes = (
  pkid: number | string,
  filter_attributes: string,
  enabled = true,
) => {
  return useQuery({
    queryKey: [pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `routing/headers/${filter_attributes}?${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
