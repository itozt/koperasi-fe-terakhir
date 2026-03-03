import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllManOnlyHeader = () => {
  return useQuery({
    queryKey: ['listManOnlyHeader'],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServiceManufacturing.get('manSkill/headers');
      return data.data;
    },
  });
};
