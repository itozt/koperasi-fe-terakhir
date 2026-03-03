import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDeleteAssetCategory = () => {
  return useMutation({
    mutationKey: ['deleteAssetCategory'],
    mutationFn: async (pkid: number | string) => {
      const response = await AxiosService.AxiosServiceFixedAsset.delete(
        `asset_category/hard/${pkid}`,
      );
      return response.data;
    },
  });
};
