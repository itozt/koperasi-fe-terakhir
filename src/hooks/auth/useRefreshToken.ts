import { useMutation } from '@tanstack/react-query';
import { useCallback } from 'react';

import { refreshTenantToken } from '@/lib/auth-utils';

export const useRefreshToken = () => {
  const mutation = useMutation({
    mutationKey: ['refreshToken'],
    mutationFn: async () => {
      const token = await refreshTenantToken();
      if (!token) {
        throw new Error('Failed to refresh tenant session');
      }
      return token;
    },
  });

  const refreshToken = useCallback(
    async () => mutation.mutateAsync(),
    [mutation],
  );

  return {
    ...mutation,
    data: refreshToken,
  };
};
