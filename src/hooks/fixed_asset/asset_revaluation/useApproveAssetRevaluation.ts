import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useApproveAssetRevaluation = () => {
  return useMutation({
    mutationKey: ['approveAssetRevaluation'],
    mutationFn: async (pkid: number | string) => {
      const response = await AxiosService.AxiosServiceFixedAsset.patch(
        `asset_revaluation/${pkid}/approve`,
      );
      return response.data;
    },
  });
};
