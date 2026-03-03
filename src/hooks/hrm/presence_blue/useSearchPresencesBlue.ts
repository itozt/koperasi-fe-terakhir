import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface SearchPresenceParams {
  name?: string;
  month?: number;
  year?: number;
  limit?: number;
}

export const useSearchPresencesBlue = (params: SearchPresenceParams) => {
  return useQuery({
    queryKey: ['searchPresencesBlue', params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      if (params.name) queryParams.append('name', params.name);
      if (params.month) queryParams.append('month', params.month.toString());
      if (params.year) queryParams.append('year', params.year.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());

      const response = await AxiosService.AxiosServiceHRM.get(
        `presence_blue/search?${queryParams.toString()}`,
      );
      return response.data;
    },
    enabled: !!(params.name || params.month || params.year),
  });
};
