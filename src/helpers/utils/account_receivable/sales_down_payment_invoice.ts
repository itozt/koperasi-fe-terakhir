import { ItemProperty } from '../inventory/item/item';

// Minimal payment method payload shape (aligned with backend DTO)
export interface PaymentMethodPayload {
  type: 'bank' | 'cash';
  bank_account_pkid?: number;
  cash_account_pkid?: number;
  payment_ref?: string | null;
  payment_date?: string | null;
}

export interface SalesDownPaymentInvoiceProperty {
  sales_order_pkid: number | null;
  currency_code: string | null;
  invoice_number: string | null;
  invoice_date: Date | null;
  due_date: Date | null;
  dispatched_date: Date | null;
  taxes_included: boolean | null;
  discount_included: boolean | null;
  discounts: number | null;
  discount_amount: number | null;
  sub_total: number | null;
  total: number | null;
  payment_status: string | null;
  delivery_cost_included: boolean | null;
  delivery_cost: number | null;
  dp_percent: number | null;
  dp_paid_amount: number | null;
  dp_method: 'percent' | 'cash' | null;
  description: string | null;
  salesOrder?: SalesOrder;
  // Optional GL/UI extras
  idempotency_key?: string;
  payment_method?: PaymentMethodPayload;
  apply_tax_on_dp?: boolean;
  numbering_pkid?: number | null;
  transaction_type_pkid?: number | null;
  accounting_period_pkid?: number | null;
}

export const salesDownPaymentInvoiceInitialState: SalesDownPaymentInvoiceProperty =
  {
    sales_order_pkid: null,
    currency_code: 'IDR',
    invoice_number: null,
    invoice_date: null,
    due_date: null,
    dispatched_date: null,
    taxes_included: true,
    discount_included: false,
    discounts: null,
    discount_amount: null,
    sub_total: null,
    total: null,
    delivery_cost_included: false,
    delivery_cost: null,
    payment_status: null,
    dp_percent: null,
    dp_paid_amount: null,
    dp_method: null,
    description: null,
    idempotency_key: undefined,
    payment_method: undefined,
    apply_tax_on_dp: false,
    numbering_pkid: null,
    transaction_type_pkid: null,
    accounting_period_pkid: null,
  };

export interface Currency {
  pkid: number;
  code: string;
  name: string;
  symbol: string;
  created_by: string;
  created_date: string;
  created_host: string;
  updated_by: string | null;
  updated_date: string | null;
  updated_host: string | null;
  is_deleted: string | null;
  deleted_by: string | null;
  deleted_date: string | null;
  deleted_host: string | null;
}

export interface SalesDetail {
  pkid: number;
  quantity: number;
  price: number;
  item: ItemProperty;
  price_per_item: number;
  total_price: number;
}

export interface Customer {
  name: string;
  contact_number: string;
  address: string;
  email: string;
  npwp: string;
}

export interface SalesOrder {
  pkid: number;
  code: string;
  customer_pkid: number;
  customer_name: string;
  total_price: number;
  total_tax: number;
  total_price_tax: number;
  payment_type: string;
  dp_percentage: number;
  dp_amount: number;
  delivery_cost: number;
  tax: number;
  discount_amount: number;
  sub_total?: number;

  invoice: string | null;
  createdAt: string;
  item_name: string;
  item_unit: string;
  customer: Customer;
  salesOrderDetails: SalesDetail[];
  invoices?: SalesDownPaymentInvoiceDetail[];
  created_by: string;
  created_date: string;
  created_host: string;
  updated_by: string | null;
  updated_date: string | null;
  updated_host: string | null;
  is_deleted: string | null;
  deleted_by: string | null;
  deleted_date: string | null;
  deleted_host: string | null;
}

export interface DpMethodOption {
  value: 'percent' | 'cash';
  label: 'Percent' | 'Cash';
}

export interface SalesDownPaymentInvoiceDetail {
  pkid: number;
  code: string;
  sales_order_pkid: number;
  currency_code: string;
  invoice_number: string;
  invoice_date: Date;
  due_date: Date;
  dispatched_date: Date | null;
  sub_total: number;
  total: number;
  taxes_included: boolean;
  taxes: number;
  total_price_item_with_taxes: number;
  discount_included: boolean;
  discounts: number | null;
  discount_amount: number;
  total_price_item_with_discount: number;
  delivery_cost_included: boolean;
  delivery_cost: number | null;
  total_price_item_with_delivery_cost: number;
  dp_percent: number;
  dp_paid_amount: number;
  dp_method: 'percent' | 'cash';
  dp_stage: string;
  remaining_payments: number;
  paid: number;
  description: string;
  payment_status: string;
  gl_journal_number: string | null;
  gl_journal_status: string | null;
  created_by: string;
  created_date: string;
  created_host: string;
  updated_by: string | null;
  updated_date: string | null;
  updated_host: string | null;
  is_deleted: boolean | null;
  deleted_by: string | null;
  deleted_date: string | null;
  deleted_host: string | null;
  salesOrder: SalesOrder;
}

export interface SalesDownPaymentInvoiceUpdateProperty {
  invoice_date?: Date | null;
  due_date?: Date | null;
  dispatched_date?: Date | null;
  description?: string | null;
}
