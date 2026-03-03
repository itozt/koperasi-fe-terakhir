import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteAssetMaintenanceType = () => {
  return useMutation({
    mutationKey: ['deleteAssetMaintenanceType'],
    mutationFn: async (pkid: string | number) => {
      const response = await AxiosService.AxiosServiceFixedAsset.delete(
        `asset_maintenance_type/${pkid}`,
      );
      return response.data;
    },
  });
};
