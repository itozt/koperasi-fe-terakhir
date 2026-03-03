import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetIssueMaterialHieararchyByFilter = (filter: string) => {
  return useQuery({
    queryKey: ['listIssueMaterialHeararchy'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `issueMaterial/hierarchy?filter=${filter}`,
      );
      return data.data;
    },
  });
};
