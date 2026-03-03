import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import { AssetMaintenanceTypeProperty } from './useCreateAssetMaintenanceType';

export const useUpdateAssetMaintenanceType = () => {
  return useMutation({
    mutationKey: ['updateAssetMaintenanceType'],
    mutationFn: async ({
      pkid,
      data,
    }: {
      pkid: string | number;
      data: AssetMaintenanceTypeProperty;
    }) => {
      const response = await AxiosService.AxiosServiceFixedAsset.put(
        `asset_maintenance_type/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};
