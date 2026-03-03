import { ItemProperty } from '../inventory/item/item';

export const paymentStatus = [
  { label: 'Pending', value: 'pending' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Verified', value: 'verified' },
  { label: 'Succeeded', value: 'succeeded' },
];
export interface PurchaseInvoiceProperty {
  purchase_order_pkid: number | null;
  currency_code: string | null;
  invoice_number: string | null;
  invoice_date: Date | null;
  due_date: Date | null;
  received_date: Date | null;
  payment_status: string | null;
  taxes_included: boolean | null;
  taxes: number | null;
  discount_included: boolean | null;
  sub_total: number | null;
  total: number | null;
  discounts: number | null;
  discount_amount: number | null;
  delivery_cost_included: boolean | null;
  delivery_cost: number | null;
  description: string | null;
  purchaseOrder?: PurchaseOrder;
}

export const purchaseInvoiceInitialState: PurchaseInvoiceProperty = {
  purchase_order_pkid: null,
  currency_code: 'IDR',
  invoice_number: null,
  invoice_date: null,
  due_date: null,
  received_date: null,
  payment_status: null,
  taxes_included: true,
  taxes: null,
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

export interface PurchaseDetail {
  pkid: number;
  quantity: number;
  price: number;
  item: ItemProperty;
  price_per_item: number;
  total_price: number;
}

export interface Supplier {
  name: string;
  contact_number: string;
  address: string;
  npwp: string;
}

export interface PurchaseOrder {
  pkid: number;
  code: string;
  requested_at: string;
  supplier_pkid: number;
  invoice: string;
  discount_amount: number;
  total_amount: number;
  delivery_cost: number;
  tax: number;
  createdAt: string;
  updatedAt: string;
  purchaseOrderDetails: PurchaseDetail[];
  supplier: Supplier;
  invoices?: import('../purchasing/purchase_order').InvoiceSummary[];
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

export interface PurchaseInvoiceDetail {
  pkid: number;
  code: string;
  purchase_order_code: string;
  currency_code: string;
  invoice_number: string;
  invoice_date: Date;
  due_date: Date;
  received_date: Date | null;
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
  purchaseOrder: PurchaseOrder;
}

export interface PurchaseInvoiceUpdateProperty {
  invoice_date?: Date | null;
  due_date?: Date | null;
  received_date?: Date | null;
  description?: string | null;
}
