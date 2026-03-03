import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteAssetDepreciationType = () => {
  return useMutation({
    mutationKey: ['deleteAssetDepreciationType'],
    mutationFn: async (pkid: number) => {
      const response = await AxiosService.AxiosServiceFixedAsset.delete(
        `asset_depreciation_type/${pkid}`,
      );
      return response.data;
    },
  });
};
