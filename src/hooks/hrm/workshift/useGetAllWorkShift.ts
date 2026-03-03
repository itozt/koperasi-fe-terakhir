import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllWorkShift = () => {
  return useQuery({
    queryKey: ['listWorkShift'],
    queryFn: async () => {
      const { data, headers } =
        await AxiosService.AxiosServiceHRM.get('work_shift');
      return { data: data.data, headers };
    },
  });
};
