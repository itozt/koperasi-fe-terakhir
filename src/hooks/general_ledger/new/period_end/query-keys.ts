import { PeriodEndQueryParams } from './types';

interface ValidateParams {
  period_year: number;
  period_month: number;
}

interface DropdownParams {
  search?: string;
  limit?: number;
  [key: string]: unknown;
}

export const periodEndKeys = {
  all: ['period-ends'] as const,
  lists: () => [...periodEndKeys.all, 'list'] as const,
  list: (params: PeriodEndQueryParams = {}) =>
    [...periodEndKeys.lists(), params] as const,
  details: () => [...periodEndKeys.all, 'detail'] as const,
  detail: (id: number) => [...periodEndKeys.details(), id] as const,
  summaries: () => [...periodEndKeys.all, 'summary'] as const,
  summary: (id: number) => [...periodEndKeys.summaries(), id] as const,
  validations: () => [...periodEndKeys.all, 'validate'] as const,
  validate: (params: ValidateParams) =>
    [...periodEndKeys.validations(), params] as const,
  dropdowns: () => [...periodEndKeys.all, 'dropdown'] as const,
  dropdown: (params: DropdownParams = {}) =>
    [...periodEndKeys.dropdowns(), params] as const,
};

export const closingBalanceKeys = {
  all: ['closing-balances'] as const,
  lists: () => [...closingBalanceKeys.all, 'list'] as const,
  list: (params: Record<string, unknown> = {}) =>
    [...closingBalanceKeys.lists(), params] as const,
};
