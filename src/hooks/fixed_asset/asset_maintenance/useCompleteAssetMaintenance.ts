import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useCompleteAssetMaintenance = () => {
  return useMutation({
    mutationKey: ['completeAssetMaintenance'],
    mutationFn: async (pkid: number) => {
      const response = await AxiosService.AxiosServiceFixedAsset.patch(
        `asset_maintenance/${pkid}/complete`,
      );
      return response.data;
    },
  });
};
