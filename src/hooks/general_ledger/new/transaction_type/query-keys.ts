/**
 * Transaction Type Query Keys
 * Hierarchical query keys for TanStack Query cache management
 */

import { createQueryKeys } from '@/lib/api/query-factory';

import type { TransactionTypeQueryParams } from './types';

export const transactionTypeKeys = createQueryKeys('transaction-types', {
  list: (params?: TransactionTypeQueryParams) => [params],
  detail: (id: string) => [id],
  dropdown: () => ['dropdown'],
  search: (params?: TransactionTypeQueryParams) => ['search', params],
  categories: () => ['categories'],
  transactionNumberings: (id: string) => ['transaction-numberings', id],
  journals: (id: string) => ['journals', id],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any);
