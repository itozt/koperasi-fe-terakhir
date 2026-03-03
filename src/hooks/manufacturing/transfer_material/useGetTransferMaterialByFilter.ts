import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetTransferMaterialByFilter = (
  filter: string,
  pkid: number | string,
) => {
  return useQuery({
    queryKey: ['listTransferMaterialWithFilter'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `transferMaterial/headers/filter?${filter}=${pkid}`,
      );
      return data.data;
    },
  });
};
