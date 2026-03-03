/**
 * useGetGLAccountsByAccountType
 * Query hook for fetching GL accounts associated with an Account Type
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { accountTypeKeys } from './query-keys';

// Placeholder type for GL Account Info until fully defined in GL Account module
// Based on return type contracts.GLAccountInfo from backend
export interface GLAccountInfo {
  id: number;
  account_no: string;
  name: string;
  account_type_id: string;
  depth_level: number;
  is_header: boolean;
  currency_id: number;
  is_fiscal: boolean;
  opening_balance: string;
  current_balance: string;
  can_edit_opening_balance: boolean;
  is_suspended: boolean;
  is_deleted: boolean;
  // Add other fields as needed based on backend contract
}

/**
 * Fetch all GL accounts associated with a specific Account Type
 *
 * @param id - Account Type ID (e.g., "CASH_BANK")
 * @returns List of GL Accounts
 */
export function useGetGLAccountsByAccountType(
  id: string,
  options?: { enabled?: boolean },
): UseQueryResult<GLAccountInfo[], Error> {
  return useQuery({
    queryKey: accountTypeKeys.glAccounts(id),
    queryFn: async () => {
      return api.generalLedger.get<GLAccountInfo[]>(
        `/accounttype/${id}/gl_account`,
      );
    },
    enabled: options?.enabled ?? !!id,
  });
}
