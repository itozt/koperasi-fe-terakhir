import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { glAccountKeys } from './query-keys';
import type { GLAccount, UpdateGLAccountRequest } from './types';

interface UpdateGLAccountVariables {
  id: number;
  data: UpdateGLAccountRequest;
}

export function useUpdateGLAccount(): UseMutationResult<
  GLAccount,
  Error,
  UpdateGLAccountVariables
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: UpdateGLAccountVariables) => {
      return api.generalLedger.put<GLAccount, UpdateGLAccountRequest>(
        `/gl-accounts/${id}`,
        data,
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: glAccountKeys.detail(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: glAccountKeys.all });
    },
  });
}
