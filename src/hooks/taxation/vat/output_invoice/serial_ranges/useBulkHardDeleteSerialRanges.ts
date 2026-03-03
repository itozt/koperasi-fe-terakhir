import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BulkIdsPayload, BulkIdsResponse } from './types';

export const useBulkHardDeleteSerialRanges = () => {
  return useMutation({
    mutationFn: async (payload: BulkIdsPayload) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        '/tax/invoice-serial-range/bulk/hard',
        { data: payload },
      );
      return data as BulkIdsResponse;
    },
  });
};

export default useBulkHardDeleteSerialRanges;
