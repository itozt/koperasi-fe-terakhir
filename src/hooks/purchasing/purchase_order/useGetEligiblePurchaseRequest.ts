import { useQuery } from '@tanstack/react-query';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetEligiblePurchaseRequest = (enabled = true) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['listEligiblePurchaseRequest'],
    queryFn: async () => {
      const token = getTenantToken();
      const { data } = await AxiosService.AxiosServicePurchasing.get(
        'purchaseOrder/eligiblePurchaseRequest',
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
    staleTime: 0,
  });
};
