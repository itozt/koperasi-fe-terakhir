import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllMachineOnlyHeader = () => {
  return useQuery({
    queryKey: ['listMachineOnlyHeader'],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServiceManufacturing.get('machine/headers');
      return data.data;
    },
  });
};
