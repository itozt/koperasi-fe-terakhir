import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseApiResponse, SignatoryInput, SignatoryRow } from './types';

export const useBulkAssignSignatory = () => {
  return useMutation({
    mutationFn: async (payload: SignatoryInput[]) => {
      type FailedBulk = { index: number; error: string };
      const { data } = await AxiosService.AxiosServiceTaxation.post<
        BaseApiResponse<{ successful: SignatoryRow[]; failed: FailedBulk[] }>
      >('/master/signatory/bulk/assign', payload);
      return (data.data.successful || []) as SignatoryRow[];
    },
  });
};
