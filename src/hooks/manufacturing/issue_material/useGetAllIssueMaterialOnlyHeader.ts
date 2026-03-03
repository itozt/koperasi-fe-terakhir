import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllIssueMaterialOnlyHeader = () => {
  return useQuery({
    queryKey: ['listIssueMaterialOnlyHeader'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        'issueMaterial/headers',
      );
      return data.data;
    },
  });
};
