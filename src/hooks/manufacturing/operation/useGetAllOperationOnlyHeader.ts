import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllOperationOnlyHeader = () => {
  return useQuery({
    queryKey: ['listOperationOnlyHeader'],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServiceManufacturing.get('operation/headers');
      return data.data;
    },
  });
};
