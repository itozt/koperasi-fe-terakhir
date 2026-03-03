import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { glAccountKeys } from './query-keys';
import type { BulkActionGLAccountRequest } from './types';

export function useBulkHardDeleteGLAccounts(): UseMutationResult<
  void,
  Error,
  BulkActionGLAccountRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkActionGLAccountRequest) => {
      return api.generalLedger.delete<void>('/gl-accounts/bulk/hard', { data });
    },
    onSuccess: (_, variables) => {
      variables.ids.forEach(id => {
        queryClient.removeQueries({ queryKey: glAccountKeys.detail(id) });
      });
      queryClient.invalidateQueries({ queryKey: glAccountKeys.all });
    },
  });
}
