import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllFamilyMember = () => {
  return useQuery({
    queryKey: ['listFamilyMember'],
    queryFn: async () => {
      const { data, headers } =
        await AxiosService.AxiosServiceHRM.get('/family_members');
      return { data: data.data, headers };
    },
  });
};
