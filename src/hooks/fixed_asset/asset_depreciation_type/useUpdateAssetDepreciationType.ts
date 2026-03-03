import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import { AssetDepreciationTypeProperty } from './useCreateAssetDepreciationType';

export const useUpdateAssetDepreciationType = () => {
  return useMutation({
    mutationKey: ['updateAssetDepreciationType'],
    mutationFn: async ({
      pkid,
      data,
    }: {
      pkid: number | string;
      data: AssetDepreciationTypeProperty;
    }) => {
      const response = await AxiosService.AxiosServiceFixedAsset.put(
        `asset_depreciation_type/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};
