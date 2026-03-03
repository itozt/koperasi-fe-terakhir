import { useMutation } from '@tanstack/react-query';
import axios from 'axios';

import { SalesDownPaymentInvoiceProperty } from '@/helpers/utils/account_receivable/sales_down_payment_invoice';
import {
  generateCorrelationId,
  generateIdempotencyKey,
} from '@/helpers/utils/common/uuid';
import AxiosService from '@/services/axiosService';

export type PaymentMethodPayload = {
  type: 'bank' | 'cash';
  bank_account_pkid?: number;
  cash_account_pkid?: number;
  payment_ref?: string | null;
  payment_date?: string | null; // ISO
};

export type CreateSalesDPInvoicePayload = {
  sales_order_pkid: number;
  invoice_number?: string | null;
  invoice_date: string; // YYYY-MM-DD
  due_date: string; // YYYY-MM-DD
  dispatched_date?: string | null; // YYYY-MM-DD
  dp_percent?: number;
  dp_paid_amount?: number; // only if dp_method='cash'
  dp_method: 'percent' | 'cash';
  dp_stage?: string;
  description?: string | null;

  // GL extras
  idempotency_key?: string;
  source_module?: 'sales';
  source_doc_type?: 'sales_dp_invoice';
  payment_method: PaymentMethodPayload;

  // VAT policy/context (optional)
  apply_tax_on_dp?: boolean;
  taxes_included?: boolean;

  // Optional routing to GL (can be omitted and defaulted by GL service)
  numbering_pkid?: number | null;
  transaction_type_pkid?: number | null;
  accounting_period_pkid?: number | null;
};

// Helper to coerce Date | string | null into ISO (YYYY-MM-DD) string or null
function toIsoDate(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  if (typeof value === 'string') return value;
  try {
    const d = new Date(value);
    // only date part (YYYY-MM-DD)
    return d.toISOString().slice(0, 10);
  } catch {
    return null;
  }
}

function buildPayloadFromUI(
  data: SalesDownPaymentInvoiceProperty,
): CreateSalesDPInvoicePayload {
  const dpMethod = (data.dp_method as 'percent' | 'cash') || 'percent';

  const ui = data as unknown as Record<string, unknown>;
  let payment_method: PaymentMethodPayload | undefined =
    (ui['payment_method'] as unknown as PaymentMethodPayload) || undefined;
  if (!payment_method) {
    const type = ui['paymentType'] as 'bank' | 'cash' | undefined;
    const bankPk = ui['bank_account_pkid'] as number | undefined;
    const cashPk = ui['cash_account_pkid'] as number | undefined;

    if (type === 'bank') {
      payment_method = { type: 'bank', bank_account_pkid: bankPk };
    } else if (type === 'cash') {
      payment_method = { type: 'cash', cash_account_pkid: cashPk };
    }
  }

  const idempotency =
    (ui['idempotency_key'] as string | undefined) ??
    generateIdempotencyKey('sales:dp');

  const payload: CreateSalesDPInvoicePayload = {
    sales_order_pkid:
      data.sales_order_pkid ??
      (() => {
        throw new Error('sales_order_pkid is required');
      })(),
    invoice_number: data.invoice_number ?? null,
    invoice_date:
      toIsoDate(data.invoice_date) || new Date().toISOString().slice(0, 10),
    due_date: toIsoDate(data.due_date) || new Date().toISOString().slice(0, 10),
    dispatched_date: toIsoDate(
      ui['dispatched_date'] as Date | string | null | undefined,
    ),
    dp_percent:
      data.dp_method === 'percent' ? Number(data.dp_percent || 0) : undefined,
    dp_paid_amount:
      data.dp_method === 'cash' ? Number(data.dp_paid_amount || 0) : undefined,
    dp_method: dpMethod,
    dp_stage: (ui['dp_stage'] as string) || undefined,
    description: data.description || null,

    // GL metadata
    idempotency_key: idempotency,
    source_module: 'sales',
    source_doc_type: 'sales_dp_invoice',

    // Required for GL journal creation
    payment_method: payment_method as PaymentMethodPayload,

    // VAT policy/context (optional toggles from UI)
    apply_tax_on_dp: (ui['apply_tax_on_dp'] as boolean) ?? false,
    taxes_included: (ui['taxes_included'] as boolean) ?? false,

    // Optional GL routing (let backend default if not provided)
    numbering_pkid: (ui['numbering_pkid'] as number | null) ?? null,
    transaction_type_pkid:
      (ui['transaction_type_pkid'] as number | null) ?? null,
    accounting_period_pkid:
      (ui['accounting_period_pkid'] as number | null) ?? null,
  };

  return payload;
}

export const useCreateSalesDownPaymentInvoice = () => {
  return useMutation({
    mutationKey: ['createSalesDownPaymentInvoice'],
    mutationFn: async (data: SalesDownPaymentInvoiceProperty) => {
      const payload = buildPayloadFromUI(data);

      /*
      if (!payload.payment_method?.type) {
        throw new Error('Payment method is required (bank or cash).');
      }
      if (
        payload.payment_method.type === 'bank' &&
        !payload.payment_method.bank_account_pkid
      ) {
        throw new Error('bank_account_pkid is required for bank payment.');
      }
      if (
        payload.payment_method.type === 'cash' &&
        !payload.payment_method.cash_account_pkid
      ) {
        throw new Error('cash_account_pkid is required for cash payment.');
      }
      */
      if (
        payload.dp_method === 'cash' &&
        !(payload.dp_paid_amount && payload.dp_paid_amount > 0)
      ) {
        throw new Error(
          'dp_paid_amount must be provided and > 0 for cash DP method.',
        );
      }
      if (
        payload.dp_method === 'percent' &&
        !(payload.dp_percent && payload.dp_percent > 0)
      ) {
        throw new Error(
          'dp_percent must be provided and > 0 for percent DP method.',
        );
      }

      const corrId = generateCorrelationId();

      try {
        const response = await AxiosService.AxiosServiceAccountReceivable.post(
          'salesDownPaymentInvoice',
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
          // Normalize backend error to readable message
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
