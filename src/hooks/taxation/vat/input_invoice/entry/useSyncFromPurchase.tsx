import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useSyncFromPurchase = () => {
  return useMutation({
    mutationFn: async (payload: {
      types?: 'invoice' | 'dp' | 'both';
      changedSince?: string;
      limit?: number;
      dryRun?: boolean;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/input-tax-invoice/sync/purchase',
        payload,
      );
      return data.data;
    },
  });
};

export default useSyncFromPurchase;
