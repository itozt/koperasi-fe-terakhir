/**
 * Hook Factory
 * Creates reusable query and mutation hooks with DI support
 */

import {
  QueryKey,
  useMutation,
  UseMutationOptions,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from '@tanstack/react-query';

import type {
  BaseEntity,
  DataProvider,
  PaginatedResponse,
  QueryOptions,
} from './types';

// ============================================================================
// TYPES
// ============================================================================

export interface QueryHookConfig<
  T extends BaseEntity,
  TFilters extends QueryOptions = QueryOptions,
> {
  /** Query key factory function */
  queryKeyFn: (filters?: TFilters) => QueryKey;
  /** Data provider instance */
  provider: DataProvider<T>;
  /** Additional react-query options */
  queryOptions?: Omit<
    UseQueryOptions<PaginatedResponse<T>>,
    'queryKey' | 'queryFn'
  >;
}

export interface GetByIdHookConfig<T extends BaseEntity> {
  /** Query key factory function */
  queryKeyFn: (id: string | number | undefined) => QueryKey;
  /** Data provider instance */
  provider: DataProvider<T>;
  /** Additional react-query options */
  queryOptions?: Omit<UseQueryOptions<T | null>, 'queryKey' | 'queryFn'>;
}

export interface MutationHookConfig<
  T extends BaseEntity,
  TPayload = Partial<T>,
> {
  /** Mutation type */
  type: 'create' | 'update' | 'delete' | 'restore';
  /** Data provider instance */
  provider: DataProvider<T>;
  /** Query keys to invalidate on success */
  invalidateKeys?: QueryKey[];
  /** Success message for toast */
  successMessage?: string;
  /** Error message for toast */
  errorMessage?: string;
  /** Additional react-query options */
  mutationOptions?: Omit<
    UseMutationOptions<T | void, Error, TPayload>,
    'mutationFn'
  >;
}

// ============================================================================
// QUERY HOOK FACTORY
// ============================================================================

/**
 * Creates a query hook for fetching paginated list data
 *
 * @example
 * ```tsx
 * const useGetAllAccountType = (filters?: AccountTypeFilters) => {
 *   const provider = useDataProvider<AccountType>({...});
 *   return createQueryHook({
 *     queryKeyFn: (f) => ['accountTypes', f],
 *     provider,
 *   })(filters);
 * };
 * ```
 */
export function createQueryHook<
  T extends BaseEntity,
  TFilters extends QueryOptions = QueryOptions,
>(config: QueryHookConfig<T, TFilters>) {
  return (filters?: TFilters) => {
    const { queryKeyFn, provider, queryOptions } = config;

    return useQuery({
      queryKey: queryKeyFn(filters),
      queryFn: () => provider.getAll(filters),
      ...queryOptions,
    });
  };
}

/**
 * Creates a query hook for fetching single item by ID
 */
export function createGetByIdHook<T extends BaseEntity>(
  config: GetByIdHookConfig<T>,
) {
  return (id?: string | number, options?: { enabled?: boolean }) => {
    const { queryKeyFn, provider, queryOptions } = config;

    return useQuery({
      queryKey: queryKeyFn(id),
      queryFn: () => provider.getById(id!),
      enabled: options?.enabled ?? !!id,
      ...queryOptions,
    });
  };
}

// ============================================================================
// MUTATION HOOK FACTORY
// ============================================================================

/**
 * Creates a mutation hook for create/update/delete operations
 */
export function createMutationHook<T extends BaseEntity, TPayload = Partial<T>>(
  config: MutationHookConfig<T, TPayload>,
) {
  return () => {
    const qc = useQueryClient();
    const { type, provider, invalidateKeys, mutationOptions } = config;

    const mutationFn = async (payload: TPayload): Promise<T | void> => {
      switch (type) {
        case 'create':
          return provider.create(
            payload as Omit<T, 'id' | 'created_at' | 'updated_at'>,
          );
        case 'update': {
          const { id, ...data } = payload as {
            id: string | number;
          } & Partial<T>;
          return provider.update(id, data as Partial<T>);
        }
        case 'delete': {
          const deleteId =
            (payload as { id: string | number }).id ??
            (payload as string | number);
          await provider.delete(deleteId);
          return;
        }
        case 'restore': {
          const restoreId =
            (payload as { id: string | number }).id ??
            (payload as string | number);
          return provider.restore!(restoreId);
        }
        default:
          throw new Error(`Unknown mutation type: ${type}`);
      }
    };

    return useMutation({
      mutationFn,
      onSuccess: async () => {
        // Invalidate specified query keys
        if (invalidateKeys) {
          await Promise.all(
            invalidateKeys.map(key => qc.invalidateQueries({ queryKey: key })),
          );
        }
      },
      ...mutationOptions,
    });
  };
}

// ============================================================================
// SIMPLIFIED HOOK CREATORS (All-in-One)
// ============================================================================

export interface CRUDHooksConfig<T extends BaseEntity> {
  /** Collection key for mock storage and query keys */
  collectionKey: string;
  /** Data provider instance */
  provider: DataProvider<T>;
  /** Query key prefix */
  queryKeyPrefix?: string;
}

/**
 * Creates all CRUD hooks for an entity type
 *
 * @example
 * ```tsx
 * const accountTypeHooks = createCRUDHooks<AccountType>({
 *   collectionKey: 'accountTypes',
 *   provider: accountTypeProvider,
 * });
 *
 * // Use in components
 * const { data } = accountTypeHooks.useGetAll(filters);
 * const createMutation = accountTypeHooks.useCreate();
 * ```
 */
export function createCRUDHooks<T extends BaseEntity>(
  config: CRUDHooksConfig<T>,
) {
  const { collectionKey, provider, queryKeyPrefix } = config;
  const prefix = queryKeyPrefix ?? collectionKey;

  const queryKeys = {
    all: [prefix] as QueryKey,
    list: (filters?: QueryOptions) => [prefix, 'list', filters] as QueryKey,
    detail: (id?: string | number) => [prefix, 'detail', id] as QueryKey,
  };

  return {
    /** Query keys for external use */
    queryKeys,

    /** Hook to fetch all items with pagination */
    useGetAll: createQueryHook<T>({
      queryKeyFn: queryKeys.list,
      provider,
    }),

    /** Hook to fetch single item by ID */
    useGetById: createGetByIdHook<T>({
      queryKeyFn: queryKeys.detail,
      provider,
    }),

    /** Hook to create new item */
    useCreate: createMutationHook<T>({
      type: 'create',
      provider,
      invalidateKeys: [queryKeys.all],
    }),

    /** Hook to update existing item */
    useUpdate: createMutationHook<T, { id: string | number } & Partial<T>>({
      type: 'update',
      provider,
      invalidateKeys: [queryKeys.all],
    }),

    /** Hook to delete item */
    useDelete: createMutationHook<T, string | number | { id: string | number }>(
      {
        type: 'delete',
        provider,
        invalidateKeys: [queryKeys.all],
      },
    ),

    /** Hook to restore soft-deleted item */
    useRestore: createMutationHook<
      T,
      string | number | { id: string | number }
    >({
      type: 'restore',
      provider,
      invalidateKeys: [queryKeys.all],
    }),
  };
}
