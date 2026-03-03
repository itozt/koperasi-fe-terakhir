import {
  QueryKey,
  useMutation,
  UseMutationOptions,
  UseMutationResult,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';

import { api, getServiceClient, ServiceClientClass } from './client';
import { ServiceName } from './service-registry';

// ============================================================================
// QUERY FACTORY
// A centralized factory for creating type-safe TanStack Query hooks.
// ============================================================================

// --------------------------------------------------------------------------
// Query Key Builders
// --------------------------------------------------------------------------

/**
 * Creates a hierarchical query key factory.
 * This enables fine-grained cache invalidation.
 *
 * @example
 * ```ts
 * const userKeys = createQueryKeys('users', {
 *   list: (filters: { page: number }) => [filters],
 *   detail: (id: number) => [id],
 * });
 *
 * userKeys.all // ['users']
 * userKeys.list({ page: 1 }) // ['users', 'list', { page: 1 }]
 * userKeys.detail(5) // ['users', 'detail', 5]
 * ```
 */
export function createQueryKeys<
  TNamespace extends string,
  TKeys extends Record<string, (..._args: unknown[]) => unknown[]>,
>(
  namespace: TNamespace,
  keys: TKeys,
): { all: readonly [TNamespace] } & {
  [K in keyof TKeys]: (
    ...args: Parameters<TKeys[K]>
  ) => readonly [TNamespace, K, ...ReturnType<TKeys[K]>];
} {
  const result = {
    all: [namespace] as const,
  } as { all: readonly [TNamespace] } & {
    [K in keyof TKeys]: (
      ...args: Parameters<TKeys[K]>
    ) => readonly [TNamespace, K, ...ReturnType<TKeys[K]>];
  };

  for (const key in keys) {
    (result as Record<string, unknown>)[key] = (...args: unknown[]) =>
      [namespace, key, ...keys[key](...args)] as const;
  }

  return result;
}

// --------------------------------------------------------------------------
// Service Client Helper
// --------------------------------------------------------------------------

/**
 * Gets the appropriate service client based on the service name.
 */
function getClient(service?: ServiceName): ServiceClientClass {
  if (!service) {
    return api.portal;
  }
  return getServiceClient(service);
}

// --------------------------------------------------------------------------
// Query Factory
// --------------------------------------------------------------------------

interface CreateQueryConfig<TResponse, TParams = void> {
  queryKey: QueryKey | ((params: TParams) => QueryKey);
  fetcher: (params: TParams) => Promise<TResponse>;
  options?: Omit<UseQueryOptions<TResponse, Error>, 'queryKey' | 'queryFn'>;
}

/**
 * Creates a reusable query hook.
 *
 * @example
 * ```ts
 * export const useUserProfile = createQuery({
 *   queryKey: ['users', 'me'],
 *   fetcher: () => api.portal.get<UserProfile>('/api/v1/users/me'),
 *   options: { staleTime: 1000 * 60 * 5 }, // 5 minutes
 * });
 *
 * // Usage in component
 * const { data, isLoading } = useUserProfile();
 * ```
 */
export function createQuery<TResponse, TParams = void>(
  config: CreateQueryConfig<TResponse, TParams>,
) {
  return (
    params?: TParams,
    overrideOptions?: Omit<
      UseQueryOptions<TResponse, Error>,
      'queryKey' | 'queryFn'
    >,
  ): UseQueryResult<TResponse, Error> => {
    const queryKey =
      typeof config.queryKey === 'function'
        ? config.queryKey(params as TParams)
        : config.queryKey;

    return useQuery<TResponse, Error>({
      queryKey,
      queryFn: () => config.fetcher(params as TParams),
      ...config.options,
      ...overrideOptions,
    });
  };
}

// --------------------------------------------------------------------------
// Mutation Factory
// --------------------------------------------------------------------------

interface CreateMutationConfig<TResponse, TVariables> {
  mutationKey?: QueryKey;
  mutationFn: (variables: TVariables) => Promise<TResponse>;
  options?: Omit<
    UseMutationOptions<TResponse, Error, TVariables>,
    'mutationKey' | 'mutationFn'
  >;
}

/**
 * Creates a reusable mutation hook.
 *
 * @example
 * ```ts
 * export const useCreateUser = createMutation({
 *   mutationKey: ['users', 'create'],
 *   mutationFn: (data: CreateUserDto) =>
 *     api.userManagement.post<User, CreateUserDto>('user/', data),
 * });
 *
 * // Usage in component
 * const { mutate, isPending } = useCreateUser();
 * mutate({ name: 'John', email: 'john@example.com' });
 * ```
 */
export function createMutation<TResponse, TVariables>(
  config: CreateMutationConfig<TResponse, TVariables>,
) {
  return (
    overrideOptions?: Omit<
      UseMutationOptions<TResponse, Error, TVariables>,
      'mutationKey' | 'mutationFn'
    >,
  ): UseMutationResult<TResponse, Error, TVariables> => {
    return useMutation<TResponse, Error, TVariables>({
      mutationKey: config.mutationKey,
      mutationFn: config.mutationFn,
      ...config.options,
      ...overrideOptions,
    });
  };
}

// --------------------------------------------------------------------------
// Pre-built API Helpers (with Service Parameter)
// --------------------------------------------------------------------------

/**
 * Creates a standard GET query hook for a REST resource.
 *
 * @param endpoint - The API endpoint
 * @param queryKey - The TanStack Query key
 * @param options - Optional query options
 * @param service - The service to use (defaults to 'portal')
 */
export function createGetQuery<TResponse>(
  endpoint: string,
  queryKey: QueryKey,
  options?: Omit<UseQueryOptions<TResponse, Error>, 'queryKey' | 'queryFn'>,
  service?: ServiceName,
) {
  const client = getClient(service);
  return createQuery<TResponse>({
    queryKey,
    fetcher: () => client.get<TResponse>(endpoint),
    options,
  });
}

/**
 * Creates a standard GET query hook with dynamic params.
 *
 * @param endpointFn - Function that returns the endpoint based on params
 * @param queryKeyFn - Function that returns the query key based on params
 * @param options - Optional query options
 * @param service - The service to use (defaults to 'portal')
 */
export function createGetQueryWithParams<TResponse, TParams = void>(
  endpointFn: (params: TParams) => string,
  queryKeyFn: (params: TParams) => QueryKey,
  options?: Omit<UseQueryOptions<TResponse, Error>, 'queryKey' | 'queryFn'>,
  service?: ServiceName,
) {
  const client = getClient(service);
  return createQuery<TResponse, TParams>({
    queryKey: queryKeyFn,
    fetcher: params => client.get<TResponse>(endpointFn(params)),
    options,
  });
}

/**
 * Creates a standard POST mutation hook.
 *
 * @param endpoint - The API endpoint
 * @param mutationKey - Optional mutation key
 * @param options - Optional mutation options
 * @param service - The service to use (defaults to 'portal')
 */
export function createPostMutation<TResponse, TVariables>(
  endpoint: string,
  mutationKey?: QueryKey,
  options?: Omit<
    UseMutationOptions<TResponse, Error, TVariables>,
    'mutationKey' | 'mutationFn'
  >,
  service?: ServiceName,
) {
  const client = getClient(service);
  return createMutation<TResponse, TVariables>({
    mutationKey,
    mutationFn: variables =>
      client.post<TResponse, TVariables>(endpoint, variables),
    options,
  });
}

/**
 * Creates a standard PUT mutation hook.
 *
 * @param endpointFn - Function that returns the endpoint based on the entity ID
 * @param mutationKey - Optional mutation key
 * @param options - Optional mutation options
 * @param service - The service to use (defaults to 'portal')
 */
export function createPutMutation<
  TResponse,
  TVariables extends { id: number | string },
>(
  endpointFn: (id: number | string) => string,
  mutationKey?: QueryKey,
  options?: Omit<
    UseMutationOptions<TResponse, Error, TVariables>,
    'mutationKey' | 'mutationFn'
  >,
  service?: ServiceName,
) {
  const client = getClient(service);
  return createMutation<TResponse, TVariables>({
    mutationKey,
    mutationFn: variables =>
      client.put<TResponse, TVariables>(endpointFn(variables.id), variables),
    options,
  });
}

/**
 * Creates a standard DELETE mutation hook.
 *
 * @param endpointFn - Function that returns the endpoint based on the entity ID
 * @param mutationKey - Optional mutation key
 * @param options - Optional mutation options
 * @param service - The service to use (defaults to 'portal')
 */
export function createDeleteMutation<TResponse = void>(
  endpointFn: (id: number | string) => string,
  mutationKey?: QueryKey,
  options?: Omit<
    UseMutationOptions<TResponse, Error, number | string>,
    'mutationKey' | 'mutationFn'
  >,
  service?: ServiceName,
) {
  const client = getClient(service);
  return createMutation<TResponse, number | string>({
    mutationKey,
    mutationFn: id => client.delete<TResponse>(endpointFn(id)),
    options,
  });
}

// --------------------------------------------------------------------------
// Export Everything
// --------------------------------------------------------------------------

export { api, getServiceClient };
export type { ServiceName };
