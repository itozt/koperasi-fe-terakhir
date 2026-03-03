import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import AxiosService from '@/services/axiosService';

export const useApproveRequestAssetTransfer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (pkid: number | string) => {
      const { data } = await AxiosService.AxiosServiceFixedAsset.patch(
        `asset_transfer/${pkid}/approve`,
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listAssetTransfer'] });
    },
    onError: (error: any) => {
      const message =
        error.response?.data?.message || 'Failed to approve asset transfer';
      toast.error(message);
    },
  });
};
