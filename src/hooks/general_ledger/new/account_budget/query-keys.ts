/**
 * Account Budget Query Keys
 */

import { createQueryKeys } from '@/lib/api/query-factory';

import type {
  BudgetMonitoringQueryParams,
  BudgetTargetDropdownQueryParams,
  BudgetTargetQueryParams,
  BudgetTransferDropdownQueryParams,
  BudgetTransferQueryParams,
} from './types';

// Budget Target Keys
export const budgetTargetKeys = createQueryKeys('budgetTargets', {
  list: (params?: BudgetTargetQueryParams) => ['all', params],
  byId: (id: number, includeDeleted?: boolean) => [
    'detail',
    id,
    includeDeleted,
  ],
  dropdown: (params?: BudgetTargetDropdownQueryParams) => ['dropdown', params],
  search: (params?: BudgetTargetQueryParams) => ['search', params],
  summary: (id: number) => ['summary', id],
  validate: (id: number) => ['validate', id],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any);

// Budget Monitoring Keys
export const budgetMonitoringKeys = createQueryKeys('budgetMonitoring', {
  list: (params?: BudgetMonitoringQueryParams) => ['all', params],
  byId: (id: number, includeDeleted?: boolean) => [
    'detail',
    id,
    includeDeleted,
  ],
  dropdown: (params?: BudgetMonitoringQueryParams) => ['dropdown', params],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any);

// Budget Transfer Keys
export const budgetTransferKeys = createQueryKeys('budgetTransfers', {
  list: (params?: BudgetTransferQueryParams) => ['all', params],
  byId: (id: number, includeDeleted?: boolean) => [
    'detail',
    id,
    includeDeleted,
  ],
  dropdown: (params?: BudgetTransferDropdownQueryParams) => [
    'dropdown',
    params,
  ],
  search: (params?: BudgetTransferQueryParams) => ['search', params],
  byAccount: (accountId: number) => ['by-account', accountId],
  byYear: (year: number) => ['by-year', year],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any);

export const accountBudgetKeys = {
  budgetTargets: budgetTargetKeys,
  monitoring: budgetMonitoringKeys,
  budgetTransfers: budgetTransferKeys,
};
