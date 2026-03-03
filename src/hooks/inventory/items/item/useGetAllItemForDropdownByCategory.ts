import { useQuery } from '@tanstack/react-query';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export const useGetAllItemForDropdownByCategory = (
  item_category_pkid: string | number,
) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery({
    queryKey: ['Item by category', item_category_pkid],
    queryFn: async () => {
      const token = Cookies.get('tenant_token');
      const { data } = await AxiosService.AxiosServiceInventory.get(
        `item/dropdown/category/${item_category_pkid}`,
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
  });
};
