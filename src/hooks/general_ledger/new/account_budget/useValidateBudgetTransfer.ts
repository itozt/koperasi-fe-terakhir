import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { api } from '@/lib/api/client';

import type {
  BudgetTransferValidationResult,
  CreateBudgetTransferRequest,
} from './types';

export function useValidateBudgetTransfer() {
  return useMutation<
    BudgetTransferValidationResult,
    AxiosError,
    CreateBudgetTransferRequest
  >({
    mutationFn: async data => {
      const response =
        await api.generalLedger.post<BudgetTransferValidationResult>(
          '/account-budget-transfers/validate', // Changed to POST as per backend handler (ValidateTransfer)
          data,
        );
      return response;
    },
  });
}
