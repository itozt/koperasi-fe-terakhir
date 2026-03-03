import { CustomerProperty } from './customer';
import { ItemProperty } from '../inventory/item/item';

export const priority = [
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
];
export const orderStatus = [
  { value: 'Pending', label: 'Pending' },
  { value: 'Confirmed', label: 'Confirmed' },
  { value: 'Shipped', label: 'Shipped' },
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
export interface SalesOrderDetailProperty {
  pkid?: number | null;
  item_pkid: number | null;
  quantity: number | null;
  description: string | null;
  currency_code: string | null;
  unit: string | null;
  selling_price: number | null;
  price_per_item?: number | null;
  total_price?: number | null;
  item?: ItemProperty;
}
export const salesOrderDetailInitialState: SalesOrderDetailProperty[] = [
  {
    item_pkid: null,
    quantity: null,
    description: null,
    currency_code: 'IDR',
    unit: null,
    selling_price: null,
  },
];
export interface SalesOrderProperty {
  pkid: number | null;
  warehouse_pkid: number | null;
  warranty_claim: number | null;
  code: string | null;
  customer_pkid: number | null;
  currency_code: string | null;
  order_date: Date | null;
  delivery_date?: Date | null;
  status: string | null;
  delivery_status?: string | null;
  payment_status: string | null;
  sub_total?: number | null;
  total_amount: number | null;
  description?: string | null;
  tax_pkid: number | null;
  tax: number | null;
  delivery_cost?: number | null;
  discount_percentage?: number | null;
  discount_amount?: number | null;
  salesOrderDetails: SalesOrderDetailProperty[];
  customer?: CustomerProperty;
  invoices?: Array<{
    pkid: number | string;
    code: string;
    dp_paid_amount: number | string;
    remaining_payments: number | string;
    [key: string]: unknown;
  }>;
}

export const salesOrderInitialState: SalesOrderProperty = {
  pkid: null,
  warehouse_pkid: null,
  warranty_claim: null,
  code: null,
  customer_pkid: null,
  currency_code: 'IDR',
  order_date: null,
  delivery_date: null,
  status: null,
  delivery_status: null,
  payment_status: null,
  sub_total: null,
  total_amount: null,
  description: null,
  discount_percentage: null,
  tax_pkid: null,
  tax: null,
  delivery_cost: null,
  discount_amount: null,
  salesOrderDetails: salesOrderDetailInitialState,
};
