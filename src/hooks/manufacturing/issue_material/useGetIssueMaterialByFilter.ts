import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetIssueMaterialByFilter = (filter: string, pkid: number) => {
  return useQuery({
    queryKey: ['listIssueMaterialWithFilter'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `issueMaterial/headers/filter?${filter}=${pkid}`,
      );
      return data.data;
    },
  });
};
