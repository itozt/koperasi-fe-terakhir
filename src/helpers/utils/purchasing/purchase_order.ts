import { PurchaseRequestProperty } from '@/helpers/utils/purchasing/purchase_request';

import { SupplierProperty } from './supplier';
import { ItemProperty } from '../inventory/item/item';

export const priority = [
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
];
export const orderStatus = [
  { value: 'Pending', label: 'Pending' },
  { value: 'Ordered', label: 'Ordered' },
  { value: 'Delivered', label: 'Delivered' },
  { value: 'Cancelled', label: 'Cancelled' },
];

export const deliveryStatus = [
  { value: 'Not Shipped', label: 'Not Shipped' },
  { value: 'Shipped', label: 'Shipped' },
  { value: 'In Transit', label: 'In Transit' },
  { value: 'Delivered', label: 'Delivered' },
  { value: 'Returned', label: 'Returned' },
  { value: 'Cancelled', label: 'Cancelled' },
];

export const paymentStatus = [
  { value: 'Unpaid', label: 'Unpaid' },
  { value: 'Paid', label: 'Paid' },
  { value: 'Partially Paid', label: 'Partially Paid' },
  { value: 'Overdue', label: 'Overdue' },
];
export interface PurchaseOrderDetailProperty {
  pkid?: number | null;
  item_pkid: number | null;
  quantity: number | null;
  description: string | null;
  currency_code: string | null;
  currency_pkid?: number | null;
  item?: ItemProperty;
  unit: string | null;
  price?: number | null;
  price_per_item?: number | null;
  total_price?: null | number;
}
export interface InvoiceSummary {
  pkid: number | string;
  paid: number | string;
  code?: string;
  invoice_number?: string;
  [key: string]: unknown;
}
export interface PurchaseOrderProperty {
  pkid: number | null;
  code: string | null;
  purchase_request_pkid?: number | null;
  supplier_pkid: number | null;
  currency_code?: string | null;
  currency_pkid?: number | null;
  requested_date: Date | null;
  order_date?: Date | null;
  delivery_date?: Date | null;
  status: string | null;
  delivery_status: string | null;
  payment_status: string | null;
  total_amount: number | null;
  sub_total: number | null;
  description?: string | null;
  tax: number | null;
  tax_pkid?: number | null;
  tax_rate?: number | null; // For UI
  tax_amount?: number | null; // For UI/Backend
  discount_percentage?: number | null;
  discount_amount?: number | null;
  discount?: number | null; // For UI
  delivery_cost?: number | null;
  delivery_fee?: number | null; // For UI
  warranty_claim?: string | null;
  purchaseOrderDetails: PurchaseOrderDetailProperty[];
  supplier?: SupplierProperty;
  purchaseRequest?: PurchaseRequestProperty;
  required_date?: Date | null; // Just in case it's used
  invoices?: InvoiceSummary[];
}
export const purchaseOrderDetailInitialState: PurchaseOrderDetailProperty[] = [
  {
    item_pkid: null,
    quantity: null,
    description: null,
    currency_code: 'IDR',
    currency_pkid: 50,
    unit: null,
    price: null,
    total_price: null,
  },
];
export const purchaseOrderInitialState: PurchaseOrderProperty = {
  pkid: null,
  code: null,
  purchase_request_pkid: null,
  supplier_pkid: null,
  currency_code: 'IDR',
  currency_pkid: 50,
  requested_date: null,
  order_date: null,
  delivery_date: null,
  status: null,
  delivery_status: null,
  payment_status: null,
  total_amount: null,
  sub_total: null,
  description: null,
  tax: null,
  tax_pkid: null,
  tax_rate: null,
  tax_amount: null,
  discount_percentage: null,
  discount_amount: null,
  discount: null,
  delivery_cost: null,
  delivery_fee: null,
  warranty_claim: null,
  purchaseOrderDetails: purchaseOrderDetailInitialState,
};
