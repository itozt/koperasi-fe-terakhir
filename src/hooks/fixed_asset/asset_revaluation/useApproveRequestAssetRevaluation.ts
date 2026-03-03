import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useApproveRequestAssetRevaluation = () => {
  return useMutation({
    mutationKey: ['approveRequestAssetRevaluation'],
    mutationFn: async (pkid: number) => {
      const response = await AxiosService.AxiosServiceFixedAsset.patch(
        `asset_revaluation/${pkid}/approve`,
      );
      return response.data;
    },
  });
};
