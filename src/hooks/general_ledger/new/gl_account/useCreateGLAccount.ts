import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { glAccountKeys } from './query-keys';
import type { CreateGLAccountRequest, GLAccount } from './types';

export function useCreateGLAccount(): UseMutationResult<
  GLAccount,
  Error,
  CreateGLAccountRequest
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateGLAccountRequest) => {
      return api.generalLedger.post<GLAccount, CreateGLAccountRequest>(
        '/gl-accounts',
        data,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: glAccountKeys.all });
    },
  });
}
