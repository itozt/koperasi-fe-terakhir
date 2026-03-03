import { useMutation } from '@tanstack/react-query';

import { AssetTransferProperty } from './useCreateAssetTransfer';
import AxiosService from '@/services/axiosService';

interface Update {
  pkid: number | string;
  data: AssetTransferProperty;
}

export const useUpdateAssetTransfer = () => {
  return useMutation({
    mutationKey: ['updateAssetTransferByPkid'],
    mutationFn: async ({ pkid, data }: Update) => {
      const response = await AxiosService.AxiosServiceFixedAsset.put(
        `asset_transfer/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};
