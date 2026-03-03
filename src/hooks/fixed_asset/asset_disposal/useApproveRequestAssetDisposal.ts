import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useApproveRequestAssetDisposal = () => {
  return useMutation({
    mutationKey: ['approveRequestAssetDisposal'],
    mutationFn: async (pkid: number) => {
      const response = await AxiosService.AxiosServiceFixedAsset.patch(
        `asset_disposal/${pkid}/approve`,
      );
      return response.data;
    },
  });
};
