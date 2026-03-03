import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllMachineStatusList = () => {
  return useQuery({
    queryKey: ['listMachineStatus'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceManufacturing.get(
        'machine/status-list',
      );
      return data.data;
    },
  });
};
