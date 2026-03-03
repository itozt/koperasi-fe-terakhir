/**
 * Currency Query Keys
 * Hierarchical query keys for TanStack Query cache management
 */

import { createQueryKeys } from '@/lib/api/query-factory';

import type { CurrencyQueryParams } from './types';

export const currencyKeys = createQueryKeys('currencies', {
  list: (params?: CurrencyQueryParams) => [params],
  detail: (id: number) => [id],
  base: () => ['base'],
  dropdown: (params?: {
    search?: string;
    is_active?: boolean;
    limit?: number;
  }) => ['dropdown', params],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any);
