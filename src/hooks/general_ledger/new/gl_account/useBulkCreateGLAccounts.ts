import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { glAccountKeys } from './query-keys';
import type { BulkCreateGLAccountRequest, GLAccount } from './types';

export function useBulkCreateGLAccounts(): UseMutationResult<
  GLAccount[],
  Error,
  BulkCreateGLAccountRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkCreateGLAccountRequest) => {
      return api.generalLedger.post<GLAccount[], BulkCreateGLAccountRequest>(
        '/gl-accounts/bulk',
        data,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: glAccountKeys.all });
    },
  });
}
