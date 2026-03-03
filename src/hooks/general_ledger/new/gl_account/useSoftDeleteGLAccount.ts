import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { glAccountKeys } from './query-keys';

export function useSoftDeleteGLAccount(): UseMutationResult<
  void,
  Error,
  number
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return api.generalLedger.delete<void>(`/gl-accounts/soft/${id}`);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: glAccountKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: glAccountKeys.all });
    },
  });
}
