import { createQueryKeys } from '@/lib/api/query-factory';

import type { TransactionNumberingQueryParams } from './types';

export const transactionNumberingKeys = createQueryKeys(
  'transaction-numberings',
  {
    list: (params?: TransactionNumberingQueryParams) => [params],
    detail: (id: number) => [id],
    byType: (transactionTypeId: string) => ['by-type', transactionTypeId],
    dropdown: (params?: { search?: string; only_suspended?: boolean }) => [
      'dropdown',
      params,
    ],
    search: (params?: TransactionNumberingQueryParams) => ['search', params],
    counters: (id: number, year?: number, month?: number) => [
      'counters',
      id,
      year,
      month,
    ],
    usage: (
      id: number,
      params?: {
        year?: number;
        month?: number;
        page?: number;
        per_page?: number;
      },
    ) => ['usage', id, params],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any,
);
