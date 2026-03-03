import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export interface AssetDepreciationTypeProperty {
  depreciation_type_code: string;
  depreciation_type_name: string;
  description?: string;
}

export const useCreateAssetDepreciationType = () => {
  return useMutation({
    mutationKey: ['createAssetDepreciationType'],
    mutationFn: async (data: AssetDepreciationTypeProperty) => {
      const response = await AxiosService.AxiosServiceFixedAsset.post(
        'asset_depreciation_type',
        data,
      );
      return response.data;
    },
  });
};
