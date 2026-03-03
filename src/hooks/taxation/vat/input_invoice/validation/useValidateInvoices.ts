import {
  useMutation,
  UseMutationResult,
  useQueryClient,
} from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

// Minimal shape expected from the backend validation result per record
export interface ValidationResult {
  id: string;
  validation_status?: string | null;
  validation_errors?: string[] | null;
}

interface ValidationErrorPayload {
  id?: string;
  status?: string;
  errors?: string[];
}

interface ValidationResponse {
  isSuccess?: boolean;
  message?: string;
  status?: number;
  data?: {
    validated?: string[];
    errors?: ValidationErrorPayload[];
  };
}

export const useValidateInvoices = (): UseMutationResult<
  ValidationResult[],
  Error,
  string[]
> => {
  const qc = useQueryClient();
  return useMutation<ValidationResult[], Error, string[]>({
    mutationFn: async (ids: string[]) => {
      const resp =
        await AxiosService.AxiosServiceTaxation.post<ValidationResponse>(
          'tax/input-tax-invoice/validate',
          { ids },
        );
      const payload = resp.data as ValidationResponse | undefined;
      // payload expected shape (example):
      // { isSuccess: true, message: 'Validation completed', status: 207, data: { validated: [id], errors: [{id, status, errors: []}] } }
      const validated: string[] = payload?.data?.validated ?? [];
      const errors: ValidationErrorPayload[] = payload?.data?.errors ?? [];

      const byId = new Map<string, ValidationResult>();
      // mark validated ids as VALID by default
      validated.forEach((id: string) =>
        byId.set(id, { id, validation_status: 'VALID', validation_errors: [] }),
      );
      // apply errors (override status if present)
      errors.forEach((e: ValidationErrorPayload) => {
        const id = e?.id;
        if (!id) return;
        const status = e.status ?? 'INVALID';
        const errs = Array.isArray(e.errors) ? e.errors : [];
        byId.set(id, {
          id,
          validation_status: status,
          validation_errors: errs,
        });
      });

      return Array.from(byId.values()) as ValidationResult[];
    },
    onSuccess: () => {
      // refetch invoice list after validation
      qc.invalidateQueries({ queryKey: ['input-invoices'] });
      qc.invalidateQueries({
        queryKey: ['input-invoices', 'validation-preview'],
      });
    },
  });
};

export default useValidateInvoices;
