import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useApproveRequestAssetMaintenance = () => {
  return useMutation({
    mutationKey: ['approveRequestAssetMaintenance'],
    mutationFn: async (pkid: number) => {
      const response = await AxiosService.AxiosServiceFixedAsset.patch(
        `asset_maintenance/${pkid}/approve`,
      );
      return response.data;
    },
  });
};
