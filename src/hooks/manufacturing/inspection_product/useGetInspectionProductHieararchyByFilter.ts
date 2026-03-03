import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetInspectionProductHieararchyByFilter = (filter: string) => {
  return useQuery({
    queryKey: ['listInspectionProductHeararchy'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        `inspectionProduct/hierarchy?filter=${filter}`,
      );
      return data.data;
    },
  });
};
