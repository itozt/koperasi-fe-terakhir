import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BulkIdsPayload, BulkIdsResponse } from './types';

export const useBulkSoftDeleteSerialRanges = () => {
  return useMutation({
    mutationFn: async (payload: BulkIdsPayload) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        '/tax/invoice-serial-range/bulk/soft',
        { data: payload },
      );
      return data as BulkIdsResponse;
    },
  });
};

export default useBulkSoftDeleteSerialRanges;
