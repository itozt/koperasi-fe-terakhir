import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetTransferMaterialHierarchyByFilter = (filter: string) => {
  return useQuery({
    queryKey: ['listTransferMaterialHeararchy'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `transferMaterial/hierarchy?filter=${filter}`,
      );
      return data.data;
    },
  });
};
