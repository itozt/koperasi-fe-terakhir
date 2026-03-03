import { useMutation } from '@tanstack/react-query';
import axios from 'axios';

import { SalesInvoiceProperty } from '@/helpers/utils/account_receivable/sales_invoice';
import {
  generateCorrelationId,
  generateIdempotencyKey,
} from '@/helpers/utils/common/uuid';
import AxiosService from '@/services/axiosService';

// Optional immediate-settlement payload (matches backend GL expectations if used)
export type PaymentMethodPayload = {
  type: 'bank' | 'cash';
  bank_account_pkid?: number;
  cash_account_pkid?: number;
  payment_ref?: string | null;
  payment_date?: string | null; // ISO
};

export type CreateSalesInvoicePayload = {
  sales_order_pkid: number;
  invoice_number?: string | null;
  invoice_date: string; // YYYY-MM-DD
  due_date: string; // YYYY-MM-DD
  dispatched_date?: string | null; // YYYY-MM-DD or null
  description?: string | null;

  // GL extras (help idempotency and tracing in backend)
  idempotency_key?: string;
  source_module?: 'sales';
  source_doc_type?: 'sales_invoice';

  // Optional flags/context (backend can derive if absent)
  taxes_included?: boolean;
  discount_included?: boolean;
  discount_amount?: number | null;

  // Optional immediate settlement (rare)
  payment_method?: PaymentMethodPayload;

  // Optional GL routing (backend can default these)
  numbering_pkid?: number | null;
  transaction_type_pkid?: number | null;
  accounting_period_pkid?: number | null;
};

// Helper to normalize date to YYYY-MM-DD
function toIsoDate(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  if (typeof value === 'string') return value;
  try {
    const d = new Date(value);
    return d.toISOString().slice(0, 10);
  } catch {
    return null;
  }
}

// Transform UI model to backend payload expected by AR service/controller
function buildPayloadFromUI(
  data: SalesInvoiceProperty,
): CreateSalesInvoicePayload {
  const ui = data as unknown as Record<string, unknown>;

  // Optional immediate payment mapping if UI provides it
  let payment_method: PaymentMethodPayload | undefined =
    (ui['payment_method'] as PaymentMethodPayload) || undefined;
  if (!payment_method) {
    const type = ui['paymentType'] as 'bank' | 'cash' | undefined;
    const bankPk = ui['bank_account_pkid'] as number | undefined;
    const cashPk = ui['cash_account_pkid'] as number | undefined;
    if (type === 'bank')
      payment_method = { type: 'bank', bank_account_pkid: bankPk };
    if (type === 'cash')
      payment_method = { type: 'cash', cash_account_pkid: cashPk };
  }

  const idempotency =
    (ui['idempotency_key'] as string | undefined) ??
    generateIdempotencyKey('sales:invoice');

  const payload: CreateSalesInvoicePayload = {
    // Required
    sales_order_pkid:
      (data.sales_order_pkid as number) ??
      (() => {
        throw new Error('sales_order_pkid is required');
      })(),
    invoice_number: data.invoice_number ?? null,
    invoice_date:
      toIsoDate(data.invoice_date) || new Date().toISOString().slice(0, 10),
    due_date: toIsoDate(data.due_date) || new Date().toISOString().slice(0, 10),
    dispatched_date: toIsoDate(
      (ui['dispatched_date'] as Date | string | null | undefined) ?? null,
    ),
    description: data.description ?? null,

    // GL metadata
    idempotency_key: idempotency,
    source_module: 'sales',
    source_doc_type: 'sales_invoice',

    // Optional context flags (backend can compute totals; these help UX/policy)
    taxes_included: (ui['taxes_included'] as boolean | undefined) ?? undefined,
    discount_included:
      (ui['discount_included'] as boolean | undefined) ?? undefined,
    discount_amount:
      (ui['discount_amount'] as number | null | undefined) ?? undefined,

    // Optional immediate settlement
    payment_method,

    // Optional GL routing (let backend default if not provided)
    numbering_pkid: (ui['numbering_pkid'] as number | null) ?? null,
    transaction_type_pkid:
      (ui['transaction_type_pkid'] as number | null) ?? null,
    accounting_period_pkid:
      (ui['accounting_period_pkid'] as number | null) ?? null,
  };

  return payload;
}

export const useCreateSalesInvoice = () => {
  return useMutation({
    mutationKey: ['createSalesInvoice'],
    mutationFn: async (data: SalesInvoiceProperty) => {
      const payload = buildPayloadFromUI(data);

      // Minimal client-side guardrails
      if (!payload.sales_order_pkid) {
        throw new Error('sales_order_pkid is required.');
      }
      if (!payload.invoice_date) {
        throw new Error('invoice_date is required.');
      }
      if (!payload.due_date) {
        throw new Error('due_date is required.');
      }
      // If immediate payment is used, enforce account pkid presence
      if (
        payload.payment_method?.type === 'bank' &&
        !payload.payment_method.bank_account_pkid
      ) {
        throw new Error('bank_account_pkid is required for bank payment.');
      }
      if (
        payload.payment_method?.type === 'cash' &&
        !payload.payment_method.cash_account_pkid
      ) {
        throw new Error('cash_account_pkid is required for cash payment.');
      }

      const corrId = generateCorrelationId();

      try {
        const response = await AxiosService.AxiosServiceAccountReceivable.post(
          'salesInvoice',
          payload,
          {
            headers: {
              'x-request-id': corrId,
            },
          },
        );
        return response.data;
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          const serverData = err.response?.data as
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
