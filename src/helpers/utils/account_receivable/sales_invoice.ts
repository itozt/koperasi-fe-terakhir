import { ItemProperty } from '../inventory/item/item';

export const paymentStatus = [
  { label: 'Pending', value: 'pending' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Verified', value: 'verified' },
  { label: 'Succeeded', value: 'succeeded' },
];

export interface SalesInvoiceProperty {
  sales_order_pkid: number | null;
  currency_code: string | null;
  invoice_number: string | null;
  invoice_date: Date | null;
  due_date: Date | null;
  dispatched_date: Date | null;
  payment_status: string | null;
  taxes_included: boolean | null;
  discount_included: boolean | null;
  sub_total: number | null;
  total: number | null;
  discounts: number | null;
  discount_amount: number | null;
  delivery_cost_included: boolean | null;
  delivery_cost: number | null;
  description: string | null;
  salesOrder?: SalesOrder;
}

export const salesInvoiceInitialState: SalesInvoiceProperty = {
  sales_order_pkid: null,
  currency_code: null,
  invoice_number: null,
  invoice_date: null,
  due_date: null,
  dispatched_date: null,
  payment_status: null,
  taxes_included: true,
  discount_included: false,
  sub_total: null,
  total: null,
  discounts: null,
  discount_amount: null,
  delivery_cost_included: false,
  delivery_cost: null,
  description: null,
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
  discount_amount: number;
  total_amount: number;
  delivery_cost: number;
  tax: number;
  sub_total?: number;
  warranty_claim?: number;
  currency_code: string;
  invoice: string | null;
  createdAt: string;
  item_name: string;
  item_unit: string;
  customer: Customer;
  salesOrderDetails: SalesDetail[];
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
  invoices?: any[]; // Keep flexible or define detailed type if needed
}

export interface SalesInvoiceDetail {
  pkid: number;
  code: string;
  sales_order_pkid: string;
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

export interface SalesInvoiceUpdateProperty {
  invoice_date?: Date | null;
  due_date?: Date | null;
  dispatched_date?: Date | null;
  description?: string | null;
}
