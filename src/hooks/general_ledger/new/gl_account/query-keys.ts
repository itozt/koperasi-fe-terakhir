import { createQueryKeys } from '@/lib/api/query-factory';

import type { GetNextNumberRequest, GLAccountQueryParams } from './types';

export const glAccountKeys = createQueryKeys('gl-accounts', {
  list: (params?: GLAccountQueryParams) => [params],
  detail: (id: number) => [id],
  dropdown: (params?: {
    account_type_id?: string;
    ancestor_id?: number;
    is_header?: boolean;
    only_suspended?: boolean;
    include_deleted?: boolean;
    only_deleted?: boolean;
  }) => ['dropdown', params],
  nextNumber: (params: GetNextNumberRequest) => ['next-number', params],
  hierarchy: (id: number, includeDeleted?: boolean) => [
    'hierarchy',
    id,
    includeDeleted,
  ],
  descendants: (id: number, includeDeleted?: boolean) => [
    'descendants',
    id,
    includeDeleted,
  ],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any);
