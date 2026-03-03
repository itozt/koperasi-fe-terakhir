import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAssetMaintenanceTypeByPkid = (
  pkid: string | number,
  enabled: boolean = true,
) => {
  return useQuery({
    queryKey: ['getAssetMaintenanceTypeByPkid', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceFixedAsset.get(
        `asset_maintenance_type/${pkid}`,
      );
      return data;
    },
    enabled,
  });
};
