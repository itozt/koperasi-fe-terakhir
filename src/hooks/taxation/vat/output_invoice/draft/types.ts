/**
 * Types for Output Tax Invoice draft hooks (aligned with backend OutputTaxInvoiceResultDTO)
 */

// ===== Entity & DTO =====
export interface OutputTaxInvoiceEntity {
  id: string;
  invoice_number: string;
  serial_id: string | null;
  serial_number: string | null;
  // Backend currently may return either the lookup code or the numeric/id form; allow both.
  // Backend returns upload_status as a string code. Keep nullable to be safe.
  upload_status: string | null;
  // Optional eager-loaded lookup relation when includeRelation contains 'upload_status'
  upload_status_info?: {
    id: string;
    code: string;
    category: string;
    description: string;
  } | null;
  source_system: string;
  source_db: string | null;
  source_entity_type: string;
  source_entity_id: string;
  source_path: string | null;
  source_hash: string | null;
  related_sources: unknown | null;
  xml_status?: string | null;
  xml_errors?: unknown | null;
  xml_generated_at?: string | null;
  notes: string | null;
  tenant_id?: number;
  created_by?: string;
  created_date: string;
  created_host?: string;
  updated_by?: string;
  updated_date: string | null;
  updated_host?: string | null;
  is_deleted: boolean;
  deleted_by?: string | null;
  deleted_date?: string | null;
  deleted_host?: string | null;
  relatedSalesDownPaymentInvoice?: {
    data?: Data | null;
    message?: string;
    isSuccess?: boolean;
    status?: number;
  };
  relatedSalesInvoice?: {
    data?: Data2 | null;
    message?: string;
    isSuccess?: boolean;
    status?: number;
  };
}

// === Related sales types (simplified, matching backend shape used by UI)
export interface Customer {
  pkid: number;
  code: string;
  name: string;
  contact_number: string;
  email: string;
  address: string;
  postal_code: string;
  city: string;
  state: string;
  country: string;
  npwp: string;
  fax_number?: unknown;
  website?: unknown;
  payment_terms?: string;
  customer_type?: string;
  industry?: string;
  account_manager?: string;
  company?: string;
  status?: boolean;
}

export interface SalesOrderDetail {
  pkid: number;
  sales_order_pkid: number;
  item_pkid: number;
  currency_code: string;
  quantity: string;
  price_per_item: string;
  total_price: string;
  description: string;
  item?: unknown;
}

export interface SalesOrder {
  pkid: number;
  code: string;
  customer_pkid: number;
  warehouse_pkid: number;
  currency_code: string;
  order_date: string;
  delivery_date: string;
  status: string;
  delivery_status: string;
  payment_status: string;
  total_amount: string;
  discount_percentage: string;
  discount_amount: string;
  delivery_cost: string;
  tax_pkid: number;
  tax: string;
  warranty_claim: string;
  description: string;
  customer: Customer;
  salesOrderDetails: SalesOrderDetail[];
}

export interface Data {
  pkid: number;
  code: string;
  sales_order_pkid: number;
  currency_code: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string;
  dispatched_date: string;
  sub_total: string;
  total: string;
  dp_percent?: string;
  dp_paid_amount?: string;
  dp_method?: string;
  dp_stage?: string;
  remaining_payments?: string;
  paid?: string;
  description?: string;
  payment_status?: string;
  tenant_id?: unknown;
  created_by?: string;
  created_date?: string;
  created_host?: string;
  updated_by?: string;
  updated_date?: string | null;
  updated_host?: string | null;
  is_deleted?: unknown;
  deleted_by?: unknown;
  deleted_date?: unknown;
  deleted_host?: unknown;
  salesOrder: SalesOrder;
}

export interface Data2 {
  pkid: number;
  code: string;
  sales_order_pkid: number;
  currency_code: string;
  invoice_number: string;
  invoice_date: string;
  due_date?: string;
  dispatched_date?: string;
  sub_total?: string;
  total?: string;
  description?: string;
  payment_status?: string;
  tenant_id?: unknown;
  created_by?: string;
  created_date?: string;
  created_host?: string;
  updated_by?: string | null;
  updated_date?: string | null;
  updated_host?: string | null;
  is_deleted?: unknown;
  deleted_by?: unknown;
  deleted_date?: unknown;
  deleted_host?: unknown;
  salesOrder: SalesOrder;
}

// End of related-sales types

export interface OutputTaxInvoiceForm {
  invoice_number: string;
  source_system: string;
  source_entity_type: string;
  source_entity_id: string;
  notes?: string | null;
  upload_status?: string | null;
}

export interface OutputTaxInvoiceEditForm extends Partial<OutputTaxInvoiceForm> {
  id: string;
}

export type OutputTaxInvoiceRow = OutputTaxInvoiceEntity & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

// ===== Dropdown DTO =====
export interface OutputTaxInvoiceDropdownItem {
  id: string;
  invoice_number: string;
  serial_number?: string | null;
  upload_status?: string | null;
}

export interface OutputTaxInvoiceDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: OutputTaxInvoiceDropdownItem[];
}

// ===== Bulk Operation DTO =====
export interface BulkCreateOutputTaxInvoiceResult {
  successful: { index: number; id: string }[];
  failed: { index: number; error: string }[];
  totalProcessed: number;
}

// ===== Response Wrappers =====
export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}

// Actual list response from backend: data is an array directly (no paging wrapper)
export type OutputTaxInvoiceListResponse = BaseServiceResponse<
  OutputTaxInvoiceEntity[]
>;
export type OutputTaxInvoiceDetailResponse =
  BaseServiceResponse<OutputTaxInvoiceEntity>;
