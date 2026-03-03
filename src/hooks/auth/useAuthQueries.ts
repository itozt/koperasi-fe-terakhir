/**
 * Mock Auth Queries (Deprecated)
 *
 * These hooks are no longer used in mock authentication.
 * All auth logic is now handled directly in useAuth.tsx.
 *
 * This file is kept for backward compatibility but should not be used.
 *
 * WARNING: This is for development only. DO NOT use in production.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// ============================================================================
// QUERY KEYS
// ============================================================================

export const authKeys = {
  all: ['auth'] as const,
  session: () => [...authKeys.all, 'session'] as const,
};

// ============================================================================
// QUERIES (DEPRECATED - Use useAuth hook instead)
// ============================================================================

/**
 * @deprecated Use useAuth hook instead
 */
export function useSession() {
  return useQuery({
    queryKey: authKeys.session(),
    queryFn: async () => {
      // Mock implementation - always return null
      return { success: false, error: 'Use useAuth hook instead' };
    },
    retry: false,
    enabled: false, // Disabled by default
  });
}

/**
 * @deprecated Use useAuth hook instead
 */
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      throw new Error('Use useAuth hook instead');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.session() });
    },
  });
}

/**
 * @deprecated Use useAuth hook instead
 */
export function useSelectTenant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      throw new Error('Use useAuth hook instead');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.session() });
    },
  });
}

/**
 * @deprecated Use useAuth hook instead
 */
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      throw new Error('Use useAuth hook instead');
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

/**
 * @deprecated Use useAuth hook instead
 */
export function useRefreshSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      throw new Error('Use useAuth hook instead');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.session() });
    },
  });
}

/**
 * @deprecated Use useAuth hook instead
 */
export function useRegister() {
  return useMutation({
    mutationFn: async () => {
      throw new Error('Use useAuth hook instead');
    },
  });
}

/**
 * @deprecated Use useAuth hook instead
 */
export function useVerifyEmail() {
  return useMutation({
    mutationFn: async () => {
      throw new Error('Use useAuth hook instead');
    },
  });
}

/**
 * @deprecated Use useAuth hook instead
 */
export function useSendPasswordReset() {
  return useMutation({
    mutationFn: async () => {
      throw new Error('Use useAuth hook instead');
    },
  });
}

/**
 * @deprecated Use useAuth hook instead
 */
export function useResetPassword() {
  return useMutation({
    mutationFn: async () => {
      throw new Error('Use useAuth hook instead');
    },
  });
}

/**
 * @deprecated Use useAuth hook instead
 */
export function useResendVerification() {
  return useMutation({
    mutationFn: async () => {
      throw new Error('Use useAuth hook instead');
    },
  });
}

/**
 * @deprecated Use useAuth hook instead
 */
export function useIntrospectToken() {
  return useMutation({
    mutationFn: async () => {
      throw new Error('Use useAuth hook instead');
    },
  });
}
