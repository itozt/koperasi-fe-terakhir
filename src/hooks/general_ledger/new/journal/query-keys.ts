/**
 * Journal Voucher Query Keys
 * Hierarchical query keys for TanStack Query cache management
 */

import { createQueryKeys } from '@/lib/api/query-factory';

import type { GLJournalVoucherQueryParams } from './types';

export const journalVoucherKeys = createQueryKeys('gl-journal-vouchers', {
  list: (params?: GLJournalVoucherQueryParams) => [params],
  detail: (id: number) => [id],
  dropdown: (params?: { search?: string; status?: string }) => [
    'dropdown',
    params,
  ],
  search: (params?: GLJournalVoucherQueryParams) => ['search', params],
  balance: (id: number) => ['balance', id],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any);
