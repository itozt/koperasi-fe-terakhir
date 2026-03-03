import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAssetCategoryByPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: [pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceFixedAsset.get(
        `asset_category/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
    refetchOnWindowFocus: false,
    staleTime: 0,
  });
};
