import { useQuery } from '@tanstack/react-query';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useSalesOrderForDropdown = (enabled = true) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['listSalesOrderForDropdown'],
    queryFn: async () => {
      const token = getTenantToken();
      const { data } = await AxiosService.AxiosServiceSales.get(
        'salesOrder/dropdown',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (!data.status) {
        await refreshToken();
      }
      return data.data;
    },
    enabled: enabled,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
