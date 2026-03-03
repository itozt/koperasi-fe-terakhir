import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export interface AssetTransferProperty {
  asset_id: string | number;
  from_department: string;
  to_department: string;
  transfer_date: string;
  transfer_reason: string;
  notes?: string;
  status?: 'pending' | 'approved' | 'transferred';
}

export const useCreateAssetTransfer = () => {
  return useMutation({
    mutationKey: ['createAssetTransfer'],
    mutationFn: async (data: AssetTransferProperty) => {
      const response = await AxiosService.AxiosServiceFixedAsset.post(
        'asset_transfer',
        data,
      );
      return response.data;
    },
  });
};
