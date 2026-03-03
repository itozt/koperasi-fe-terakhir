import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAssetNumberGroupForDropdown = () => {
  return useQuery({
    queryKey: ['listNumberGroupDropdown'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceFixedAsset.get(
        'asset_number_groups/dropdown',
      );
      return data.data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
