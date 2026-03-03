import { useMutation, UseMutationResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import type { PreviewFormatRequest, PreviewFormatResponse } from './types';

export function usePreviewFormat(): UseMutationResult<
  PreviewFormatResponse,
  Error,
  PreviewFormatRequest
> {
  return useMutation({
    mutationFn: async (data: PreviewFormatRequest) => {
      return api.generalLedger.post<
        PreviewFormatResponse,
        PreviewFormatRequest
      >('/transaction-numberings/preview', data);
    },
  });
}
