import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAssetMaintenanceByPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['assetMaintenanceByPkid', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceFixedAsset.get(
        `asset_maintenance/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
