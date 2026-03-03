import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export interface AssetMaintenanceTypeProperty {
  maintenance_type_code: string;
  maintenance_type_name: string;
  description?: string;
}

export const useCreateAssetMaintenanceType = () => {
  return useMutation({
    mutationKey: ['createAssetMaintenanceType'],
    mutationFn: async (data: AssetMaintenanceTypeProperty) => {
      const response = await AxiosService.AxiosServiceFixedAsset.post(
        'asset_maintenance_type',
        data,
      );
      return response.data;
    },
  });
};
