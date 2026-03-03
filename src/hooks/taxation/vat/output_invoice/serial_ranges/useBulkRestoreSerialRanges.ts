import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BulkIdsPayload, BulkIdsResponse } from './types';

export const useBulkRestoreSerialRanges = () => {
  return useMutation({
    mutationFn: async (payload: BulkIdsPayload) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/invoice-serial-range/bulk/restore',
        payload,
      );
      return data as BulkIdsResponse;
    },
  });
};

export default useBulkRestoreSerialRanges;
