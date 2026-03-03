/**
 * Account Type Query Keys
 * Hierarchical query keys for TanStack Query cache management
 */

import { createQueryKeys } from '@/lib/api/query-factory';

import type { AccountTypeQueryParams } from './types';

export const accountTypeKeys = createQueryKeys('account-types', {
  list: (params?: AccountTypeQueryParams) => [params],
  detail: (id: string) => [id],
  dropdown: () => ['dropdown'],
  glAccounts: (id: string) => ['gl-accounts', id],
  journals: (id: string) => ['journals', id],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any);
