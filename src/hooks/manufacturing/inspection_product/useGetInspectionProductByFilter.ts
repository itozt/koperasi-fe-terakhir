import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetInspectionProductByFilter = (
  filter: string,
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['listInspectionProductWithFilter'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `inspectionProduct/headers/filter?${filter}=${pkid}`,
      );
      return data.data;
    },
    enabled,
  });
};
