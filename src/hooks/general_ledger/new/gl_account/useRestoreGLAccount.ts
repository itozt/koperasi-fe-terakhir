import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { glAccountKeys } from './query-keys';

export function useRestoreGLAccount(): UseMutationResult<void, Error, number> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.put<void>(`/gl-accounts/restore/${id}`, {});
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: glAccountKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: glAccountKeys.all });
    },
  });
}
