import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { transactionNumberingKeys } from './query-keys';
import type { GenerateNumberRequest, GenerateNumberResponse } from './types';

interface GenerateNumberVariables {
  id: number;
  data: GenerateNumberRequest;
}

export function useGenerateNumber(): UseMutationResult<
  GenerateNumberResponse,
  Error,
  GenerateNumberVariables
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: GenerateNumberVariables) => {
      return api.generalLedger.post<
        GenerateNumberResponse,
        GenerateNumberRequest
      >(`/transaction-numberings/${id}/generate`, data);
    },
    onSuccess: (_, variables) => {
      // Invalidate the numbering detail as counter has changed
      queryClient.invalidateQueries({
        queryKey: transactionNumberingKeys.detail(variables.id),
      });
    },
  });
}
