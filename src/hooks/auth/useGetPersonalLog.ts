import { useQuery } from '@tanstack/react-query';

import { getTenantToken } from '@/lib/auth-utils';

import AxiosService from '@/services/axiosService';

export const useGetPersonalLog = () => {
  return useQuery({
    queryKey: ['getPersonalLog'],
    queryFn: async () => {
      const token = getTenantToken();
      const response = await AxiosService.AxiosServiceUserManagement.get(
        '/personal/log',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data.data;
    },
  });
};
