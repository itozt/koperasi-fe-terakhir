import { useQuery } from '@tanstack/react-query';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetAllCurrencyByDropdown = () => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['listCurrencyByDropdown'],
    queryFn: async () => {
      const token = Cookies.get('tenant_token');
      const { data } = await AxiosService.AxiosServiceGeneralSystem.get(
        'currency/dropdown',
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!data.status) {
        await refreshToken();
      }
      return data.data;
    },
  });
};
