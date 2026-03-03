import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAssetForDropdown = (params?: {
  search?: string;
  filter?: string;
}) => {
  return useQuery({
    queryKey: ['listAssetForDropdown', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceFixedAsset.get(
        'asset/dropdown',
        { params },
      );
      return data.data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
