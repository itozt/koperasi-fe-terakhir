import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetSupplierForDropdown = () => {
  return useQuery({
    queryKey: ['getSupplierForDropdown'],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServicePurchasing.get('supplier');
      return data.data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
