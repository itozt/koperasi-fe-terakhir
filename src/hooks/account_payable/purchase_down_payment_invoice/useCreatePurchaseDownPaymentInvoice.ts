import { useMutation } from '@tanstack/react-query';
import axios from 'axios';

import {
  generateCorrelationId,
  generateIdempotencyKey,
} from '@/helpers/utils/common/uuid';
import AxiosService from '@/services/axiosService';

// Payload contract aligned with backend AutomateJournalCreationService expectation (DP focus)
export type PaymentMethodPayload = {
  type: 'bank' | 'cash';
  bank_account_pkid?: number;
  cash_account_pkid?: number;
  payment_ref?: string | null;
  payment_date?: string | null; // ISO
};

export type CreatePurchaseDPInvoicePayload = {
  // Existing business fields
  purchase_order_pkid: number;
  currency_code: string;
  invoice_number?: string | null;
  invoice_date: string; // ISO (yyyy-mm-dd)
  due_date?: string | null; // ISO
  received_date?: string | null;
  taxes_included: boolean;
  discount_included: boolean;
  discount_amount?: number;
  delivery_cost_included: boolean;
  delivery_cost?: number;
  dp_percent?: number;
  dp_paid_amount: number;
  dp_method: 'percent' | 'cash';
  dp_stage?: string;
  description?: string | null;

  // New for GL automation/journal creation
  idempotency_key?: string; // generated client-side if absent
  source_module?: 'purchase'; // constant
  source_doc_type?: 'purchase_dp_invoice'; // constant
  payment_method: PaymentMethodPayload;
  // optional overrides
  advance_coa_pkid?: number;
  numbering_pkid?: number | null;
  transaction_type_pkid?: number | null;
  apply_tax_on_dp?: boolean;
};

export type ApiResponse<T = unknown> = {
  data: T;
  message?: string;
  isSuccess?: boolean;
  status?: number;
};

// Call your AP service endpoint to create DP invoice (which in turn triggers GL journal creation)
async function createPurchaseDPInvoiceApi(
  body: CreatePurchaseDPInvoicePayload,
): Promise<ApiResponse> {
  // Ensure idempotency & source metadata
  const idempotency = body.idempotency_key ?? generateIdempotencyKey();
  const payload = {
    ...body,
    idempotency_key: idempotency,
    source_module: 'purchase',
    source_doc_type: 'purchase_dp_invoice',
  };
  try {
    const axiosResp = await AxiosService.AxiosServiceAccountPayable.post(
      'purchaseDownPaymentInvoice',
      payload,
      {
        headers: {
          'x-request-id': generateCorrelationId(),
        },
      },
    );
    return axiosResp.data as ApiResponse;
  } catch (err: unknown) {
    if (axios.isAxiosError(err)) {
      const serverData = err.response?.data;
      const serverMessage =
        (serverData && (serverData.message ?? serverData)) || err.message;
      throw new Error(
        typeof serverMessage === 'string'
          ? serverMessage
          : JSON.stringify(serverMessage),
      );
    }
    // Non-axios error
    throw err instanceof Error ? err : new Error(String(err));
  }
}

export function useCreatePurchaseDownPaymentInvoice() {
  return useMutation({
    mutationKey: ['create-purchase-dp-invoice'],
    mutationFn: createPurchaseDPInvoiceApi,
  });
}
