import { useMutation } from '@tanstack/react-query';
import axios from 'axios';

import {
  generateCorrelationId,
  generateIdempotencyKey,
} from '@/helpers/utils/common/uuid';
import AxiosService from '@/services/axiosService';

export type CreatePurchaseInvoicePayload = {
  purchase_order_pkid: number;
  invoice_number: string | null;
  invoice_date: string; // YYYY-MM-DD
  due_date: string; // YYYY-MM-DD (required by DTO)
  received_date?: string | null; // YYYY-MM-DD or null
  taxes_included?: boolean;
  discount_included?: boolean;
  description?: string | null;
  // GL extras
  idempotency_key?: string;
  payment_method?: {
    type: 'bank' | 'cash';
    bank_account_pkid?: number;
    cash_account_pkid?: number;
    payment_ref?: string | null;
    payment_date?: string | null; // ISO string
  };
};

export const useCreatePurchaseInvoice = () => {
  return useMutation({
    mutationKey: ['createPurchaseInvoice'],
    mutationFn: async (data: CreatePurchaseInvoicePayload) => {
      // Ensure idempotency & source metadata similar to DP create
      const idempotency =
        data.idempotency_key ?? generateIdempotencyKey('purchase:invoice');
      const payload: CreatePurchaseInvoicePayload = {
        ...data,
        idempotency_key: idempotency,
      };
      try {
        const response = await AxiosService.AxiosServiceAccountPayable.post(
          'purchaseInvoice',
          payload,
          {
            headers: {
              'x-request-id': generateCorrelationId(),
            },
          },
        );
        return response.data;
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          const serverData = err.response?.data as unknown as
            | { message?: string }
            | undefined;
          const serverMessage =
            (serverData && (serverData.message ?? serverData)) || err.message;
          throw new Error(
            typeof serverMessage === 'string'
              ? serverMessage
              : JSON.stringify(serverMessage),
          );
        }
        throw err instanceof Error ? err : new Error(String(err));
      }
    },
  });
};
