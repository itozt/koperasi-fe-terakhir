import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { glAccountKeys } from './query-keys';
import type { BulkUpdateGLAccountRequest, GLAccount } from './types';

export function useBulkUpdateGLAccounts(): UseMutationResult<
  GLAccount[],
  Error,
  BulkUpdateGLAccountRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkUpdateGLAccountRequest) => {
      return api.generalLedger.put<GLAccount[], BulkUpdateGLAccountRequest>(
        '/gl-accounts/bulk',
        data,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: glAccountKeys.all });
    },
  });
}
